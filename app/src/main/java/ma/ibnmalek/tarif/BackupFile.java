package ma.ibnmalek.tarif;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Keeps a copy of the saved trips in Documents/Barkou, outside the app's own storage,
 * so it survives uninstalling the app.
 */
final class BackupFile {

    static final String NAME = "barkou-sauvegarde.json";
    private static final String DIR = "Barkou";
    private static final String TAG = "Barkou";
    private static final String PREFS = "backup";
    private static final String KEY_URI = "uri";
    private static final int MAX_BYTES = 10 * 1024 * 1024;

    private BackupFile() {}

    /** True when Android 6-9 needs the storage permission before the file can be written. */
    static boolean needsPermission(Context c) {
        return storedUri(c) == null
                && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
                && Build.VERSION.SDK_INT < Build.VERSION_CODES.Q
                && c.checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)
                    != android.content.pm.PackageManager.PERMISSION_GRANTED;
    }

    static boolean write(Context c, String json) {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        Uri uri = storedUri(c);
        if (uri != null) {
            try {
                writeTo(c.getContentResolver(), uri, bytes);
                return true;
            } catch (IOException | SecurityException | IllegalArgumentException e) {
                // the file was deleted or moved; make a new one
                Log.w(TAG, "backup target unusable, creating a new file", e);
                remember(c, null);
            }
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                uri = createInDocuments(c);
                writeTo(c.getContentResolver(), uri, bytes);
                remember(c, uri);
            } else {
                File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS), DIR);
                if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("cannot create " + dir);
                try (OutputStream out = new FileOutputStream(new File(dir, NAME))) {
                    out.write(bytes);
                }
            }
            return true;
        } catch (IOException | SecurityException | IllegalArgumentException e) {
            Log.w(TAG, "backup not written", e);
            return false;
        }
    }

    /** Uses the file the user picked to restore as the target of later copies, when Android allows writing to it. */
    static void useAsTarget(Context c, Uri uri) {
        try {
            c.getContentResolver().takePersistableUriPermission(uri,
                    android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION | android.content.Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            remember(c, uri);
        } catch (SecurityException e) {
            Log.i(TAG, "picked backup is read-only, keeping the current target");
        }
    }

    static String read(ContentResolver resolver, Uri uri) throws IOException {
        try (InputStream in = resolver.openInputStream(uri)) {
            if (in == null) throw new IOException("cannot open " + uri);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
                if (out.size() > MAX_BYTES) throw new IOException("file too large for a Barkou backup");
            }
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private static Uri createInDocuments(Context c) throws IOException {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, NAME);
        v.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOCUMENTS + "/" + DIR);
        Uri uri = c.getContentResolver().insert(MediaStore.Files.getContentUri("external"), v);
        if (uri == null) throw new IOException("MediaStore refused the backup file");
        return uri;
    }

    private static void writeTo(ContentResolver resolver, Uri uri, byte[] bytes) throws IOException {
        try (OutputStream out = resolver.openOutputStream(uri, "wt")) {
            if (out == null) throw new IOException("cannot write " + uri);
            out.write(bytes);
        }
    }

    private static Uri storedUri(Context c) {
        String s = prefs(c).getString(KEY_URI, null);
        return s == null ? null : Uri.parse(s);
    }

    private static void remember(Context c, Uri uri) {
        prefs(c).edit().putString(KEY_URI, uri == null ? null : uri.toString()).apply();
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
