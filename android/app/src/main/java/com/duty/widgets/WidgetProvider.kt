package com.duty.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.text.format.DateFormat
import android.widget.RemoteViews
import com.anonymous.DutyApp.R
import java.util.Date

class WidgetProvider : AppWidgetProvider() {
  companion object {
    const val ACTION_REFRESH_WIDGET = "com.duty.widgets.ACTION_REFRESH_WIDGET"
    private fun updateWidget(
      context: Context,
      appWidgetManager: AppWidgetManager,
      appWidgetId: Int
    ) {
      val task = WidgetService.getFirstActiveTask(context)
      val views = RemoteViews(context.packageName, R.layout.widget_layout)

      if (task != null) {
        val deadlineText = DateFormat.format("dd.MM.yyyy HH:mm", Date(task.deadline)).toString()
        views.setTextViewText(R.id.widgetTitle, task.title)
        views.setTextViewText(R.id.widgetDeadline, "Дедлайн: $deadlineText")
        views.setTextViewText(
          R.id.widgetStatus,
          when (task.status) {
            "completed" -> "Статус: Выполнено"
            "overdue" -> "Статус: Просрочено"
            "overdue_completed" -> "Статус: Выполнено с опозданием"
            else -> "Статус: Активна"
          }
        )
      } else {
        views.setTextViewText(R.id.widgetTitle, "Нет активных задач")
        views.setTextViewText(R.id.widgetDeadline, "Дедлайн: --")
        views.setTextViewText(R.id.widgetStatus, "Статус: --")
      }

      val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
      if (launchIntent != null) {
        val pendingIntent = PendingIntent.getActivity(
          context,
          appWidgetId,
          launchIntent,
          PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widgetRoot, pendingIntent)
      }

      appWidgetManager.updateAppWidget(appWidgetId, views)
    }
  }

  override fun onUpdate(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetIds: IntArray
  ) {
    appWidgetIds.forEach { appWidgetId ->
      updateWidget(context, appWidgetManager, appWidgetId)
    }
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (
      intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE ||
      intent.action == ACTION_REFRESH_WIDGET
    ) {
      val appWidgetManager = AppWidgetManager.getInstance(context)
      val ids = appWidgetManager.getAppWidgetIds(
        ComponentName(context, WidgetProvider::class.java)
      )
      ids.forEach { appWidgetId ->
        updateWidget(context, appWidgetManager, appWidgetId)
      }
    }
  }
}
