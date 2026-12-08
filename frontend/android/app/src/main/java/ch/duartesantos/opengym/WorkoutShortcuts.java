package ch.duartesantos.opengym;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import java.util.Arrays;

/** Explicit intents also address the debug applicationId, which has a .test suffix. */
final class WorkoutShortcuts {
    static void publish(Activity activity) {
        if (Build.VERSION.SDK_INT < 25) return;
        ShortcutManager manager = activity.getSystemService(ShortcutManager.class);
        if (manager == null || manager.isRateLimitingActive()) return;
        try {
            manager.setDynamicShortcuts(Arrays.asList(
                shortcut(activity, "workout", R.string.shortcut_workout, R.drawable.ic_shortcut_workout, 0),
                shortcut(activity, "train", R.string.shortcut_muscles, R.drawable.ic_shortcut_workout, 1),
                shortcut(activity, "checkin", R.string.shortcut_checkin, R.drawable.ic_shortcut_checkin, 2)
            ));
        } catch (IllegalArgumentException | IllegalStateException ignored) {
            // A launcher limit or a locked user must not prevent the app from opening.
        }
    }

    private static ShortcutInfo shortcut(Activity activity, String id, int label, int icon, int rank) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("opengym://" + id), activity, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return new ShortcutInfo.Builder(activity, id)
            .setShortLabel(activity.getString(label))
            .setIcon(Icon.createWithResource(activity, icon))
            .setRank(rank).setIntent(intent).build();
    }
}
