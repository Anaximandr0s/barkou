package ma.ibnmalek.tarif;

import android.Manifest;
import android.annotation.TargetApi;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Hosts the offline web interface from app/src/main/assets in a WebView.
 */
public class MainActivity extends Activity {

    private static final int PICK_BACKUP = 1;
    private static final int ASK_STORAGE = 2;
    private static final String ASKED_STORAGE = "asked_storage";

    private WebView web;
    private String pendingBackup;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        web = new WebView(this);
        web.setWebViewClient(new WebViewClient());

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);   // localStorage keeps the boat name, last inputs and saved trips
        s.setAllowFileAccess(true);
        s.setTextZoom(100);             // keeps the layout stable whatever the phone's font size setting

        web.addJavascriptInterface(new Bridge(), "BarkouAndroid");
        web.setBackgroundColor(0xFFE9F1F5);
        setContentView(web);

        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl("file:///android_asset/index.html");
        }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    /** Called from backup.js. Methods run on a WebView background thread, not the UI thread. */
    private final class Bridge {
        @JavascriptInterface
        public boolean save(String json) {
            if (BackupFile.needsPermission(MainActivity.this)) {
                askStorage(json);
                return false;
            }
            return BackupFile.write(MainActivity.this, json);
        }

        @JavascriptInterface
        public void share(String json) {
            runOnUiThread(() -> shareBackup(json));
        }

        @JavascriptInterface
        public void restore() {
            runOnUiThread(MainActivity.this::pickBackup);
        }
    }

    // Android 6-9 only (needsPermission checks it). Asked once: after a refusal the share button still works.
    @TargetApi(23)
    private void askStorage(String json) {
        if (getPreferences(MODE_PRIVATE).getBoolean(ASKED_STORAGE, false)) return;
        getPreferences(MODE_PRIVATE).edit().putBoolean(ASKED_STORAGE, true).apply();
        pendingBackup = json;
        runOnUiThread(() -> requestPermissions(new String[] {Manifest.permission.WRITE_EXTERNAL_STORAGE}, ASK_STORAGE));
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode != ASK_STORAGE || pendingBackup == null) return;
        boolean granted = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (granted && BackupFile.write(this, pendingBackup)) web.evaluateJavascript("Backup.onSaved()", null);
        pendingBackup = null;
    }

    private void shareBackup(String json) {
        try (OutputStream out = new FileOutputStream(BackupProvider.file(this))) {
            out.write(json.getBytes(StandardCharsets.UTF_8));
        } catch (IOException e) {
            Log.w("Barkou", "cannot prepare the backup to share", e);
            return;
        }
        Intent send = new Intent(Intent.ACTION_SEND)
                .setType("application/json")
                .putExtra(Intent.EXTRA_STREAM, BackupProvider.uri())
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivity(Intent.createChooser(send, "Envoyer la sauvegarde"));
    }

    private void pickBackup() {
        // "*/*" because many phones label .json files as application/octet-stream
        Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                        | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        try {
            startActivityForResult(pick, PICK_BACKUP);
        } catch (ActivityNotFoundException e) {
            deliverRestore("''");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != PICK_BACKUP) return;
        Uri uri = data == null ? null : data.getData();
        if (resultCode != RESULT_OK || uri == null) {
            deliverRestore("null");
            return;
        }
        try {
            String text = BackupFile.read(getContentResolver(), uri);
            BackupFile.useAsTarget(this, uri);
            // old WebViews end a string literal at U+2028/2029, which JSONObject.quote leaves as is
            deliverRestore(JSONObject.quote(text).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"));
        } catch (IOException | SecurityException e) {
            Log.w("Barkou", "cannot read the picked backup", e);
            deliverRestore("''");
        }
    }

    private void deliverRestore(String jsArg) {
        web.evaluateJavascript("Backup.onRestore(" + jsArg + ")", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }
}
