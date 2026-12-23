package pt.contado.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/** Widget pequeno: um só botão que abre logo o microfone. */
public class VoiceWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_voice);
        views.setOnClickPendingIntent(R.id.widget_voice, ExpenseWidget.open(context, ExpenseWidget.VOICE));
        manager.updateAppWidget(ids, views);
    }
}
