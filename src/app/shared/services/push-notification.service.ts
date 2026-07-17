import { Injectable, inject } from '@angular/core';
import { BrazePushNotification } from '@models/braze/braze-push-notification';
import { PushNotifications, PushNotificationSchema } from '@capacitor/push-notifications';
import { InboxService } from '@services/inbox.service';

@Injectable({
  providedIn: 'root'
})
export class PushNotificationService {
  private inboxService = inject(InboxService);

  private getBrazeInstance(): any {
    const rawWindow = window as any;
    return (
      rawWindow.BrazePlugin ||
      rawWindow.AppboyPlugin ||
      rawWindow.plugins?.BrazePlugin ||
      rawWindow.plugins?.AppboyPlugin ||
      rawWindow.appboy ||
      rawWindow.braze
    );
  }

  init() {
    PushNotifications.addListener('registration', (token) => {
      console.log('~ PushNotificationService ~ token registered:', token.value);
      
      const braze = this.getBrazeInstance();
      if (braze) {
        // Method name might vary based on your specific Cordova wrapper version (e.g., registerPushToken or registerDeviceToken)
        if (typeof braze.registerPushToken === 'function') {
          braze.registerPushToken(token.value);
        } else if (typeof braze.registerDeviceToken === 'function') {
          braze.registerDeviceToken(token.value);
        }
      }
    });

    PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema | BrazePushNotification) => {
        console.log('~ PushNotificationService ~ pushNotificationReceived:', notification);
        this.processNotificationPayload(notification);
      }
    );

    this.setupBrazeNativeListenerFallback();

    this.registerPush();
  }

  private setupBrazeNativeListenerFallback() {
    const braze = this.getBrazeInstance();
    if (braze && typeof braze.setOnPushReceivedCallback === 'function') {
      braze.setOnPushReceivedCallback((notification: any) => {
        console.log('~ Braze Native Notification Callback Recieved ~', notification);
        this.processNotificationPayload(notification);
      });
    }
  }

  private processNotificationPayload(notification: any) {
    try {
      const data: any = notification?.data || notification?.extras || notification;
      let parsedExtra: any;

      if (data && typeof data.extra === 'string') {
        try {
          parsedExtra = JSON.parse(data.extra);
        } catch (err) {}
      } else if (data && typeof data === 'object' && data.extra) {
        parsedExtra = data.extra;
      }

      if (!parsedExtra && data?.type === 'inbox') {
        parsedExtra = data;
      }

      if (parsedExtra && parsedExtra.type === 'inbox') {
        const braze = this.getBrazeInstance();
        if (braze && typeof braze.requestContentCardsRefresh === 'function') {
          braze.requestContentCardsRefresh();
          console.log('Braze: requested content cards refresh via listener');
        }
        this.inboxService.refreshContentCards();
      }
    } catch (e) {
      console.warn('Error processing push notification payload', e);
    }
  }

  async registerPush(): Promise<void> {
    let pushReq = await PushNotifications.checkPermissions();
    if (pushReq.receive === 'prompt') {
      pushReq = await PushNotifications.requestPermissions();
    }
    if (pushReq.receive === 'granted') {
      await PushNotifications.register();
    }
  }
}
