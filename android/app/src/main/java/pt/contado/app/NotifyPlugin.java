package pt.contado.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Avisos de limites na barra de notificações. Tocar num aviso abre a app no endereço recebido. */
@CapacitorPlugin(name = "Notify", permissions = @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }))
public class NotifyPlugin extends Plugin {

    private static final String CHANNEL = "limites";
    private static final int ID = 1;

    @PluginMethod
    public void prepare(PluginCall call) {
        // Antes do Android 13 não é preciso pedir. Depois de uma recusa não se insiste.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && getPermissionState("notifications") == PermissionState.PROMPT) {
            requestPermissionForAlias("notifications", call, "afterPermission");
        } else {
            call.resolve();
        }
    }

    @PermissionCallback
    private void afterPermission(PluginCall call) {
        call.resolve();
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void show(PluginCall call) {
        NotificationManagerCompat manager = NotificationManagerCompat.from(getContext());
        if (manager.areNotificationsEnabled()) {
            // Repetir a criação só atualiza o nome, que acompanha o idioma da app.
            NotificationChannel channel = new NotificationChannel(CHANNEL, call.getString("channel", ""), NotificationManager.IMPORTANCE_DEFAULT);
            manager.createNotificationChannel(channel);
            String body = call.getString("body", "");
            manager.notify(
                call.getString("tag"),
                ID,
                new NotificationCompat.Builder(getContext(), CHANNEL)
                    .setSmallIcon(R.drawable.ic_notification)
                    .setColor(0xFF2355D8)
                    .setContentTitle(call.getString("title", ""))
                    .setContentText(body)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                    .setContentIntent(ExpenseWidget.open(getContext(), call.getString("url", ExpenseWidget.HOME)))
                    .setAutoCancel(true)
                    .build()
            );
        }
        call.resolve();
    }

    @PluginMethod
    public void dismiss(PluginCall call) {
        NotificationManagerCompat.from(getContext()).cancel(call.getString("tag"), ID);
        call.resolve();
    }
}
