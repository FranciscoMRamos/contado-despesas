package pt.contado.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.RemoteViews;
import java.time.YearMonth;

/** Widget com o total do mês e os botões de adicionar e de falar. */
public class ExpenseWidget extends AppWidgetProvider {

    static final String HOME = "contado://inicio";
    static final String ADD = "contado://adicionar";
    static final String VOICE = "contado://voz";

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("widget", Context.MODE_PRIVATE);
    }

    static void store(Context context, String month, String total, String empty, String label, String emptyLabel) {
        prefs(context)
            .edit()
            .putString("month", month)
            .putString("total", total)
            .putString("empty", empty)
            .putString("label", label)
            .putString("emptyLabel", emptyLabel)
            .apply();
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, ExpenseWidget.class));
        if (ids.length > 0) manager.updateAppWidget(ids, render(context));
    }

    static PendingIntent open(Context context, String url) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url), context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static RemoteViews render(Context context) {
        SharedPreferences p = prefs(context);
        // No início de um mês novo o total guardado é do mês anterior: mostrar zero até a app abrir.
        boolean current = YearMonth.now().toString().equals(p.getString("month", ""));
        String total = p.getString(current ? "total" : "empty", context.getString(R.string.widget_zero));
        String label = p.getString(current ? "label" : "emptyLabel", context.getString(R.string.app_name));

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_expense);
        views.setTextViewText(R.id.widget_label, label);
        views.setTextViewText(R.id.widget_total, total);
        views.setOnClickPendingIntent(R.id.widget_root, open(context, HOME));
        views.setOnClickPendingIntent(R.id.widget_add, open(context, ADD));
        views.setOnClickPendingIntent(R.id.widget_voice, open(context, VOICE));
        return views;
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        manager.updateAppWidget(ids, render(context));
    }
}
