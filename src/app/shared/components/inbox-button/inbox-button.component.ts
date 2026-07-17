import { AfterViewInit, Component, input, inject, effect } from '@angular/core';
import { IonButton, IonIcon, IonAccordion, ModalController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { notificationsOutline } from 'ionicons/icons';
import anime, { AnimeInstance } from 'animejs';
import { InboxComponent } from '@components/inbox/inbox.component';
import { InboxService } from '@services/inbox.service';

@Component({
  selector: 'app-inbox-button',
  template: `
    <div class="notification-button">
      @if (hasUnread()) {
      <div class="notification-button-count">
        {{ unreadCount() > 9 ? '9+' : unreadCount() }}
      </div>
      }
      <ion-button class="bell" [slot]="slot()" fill="clear" (click)="showInbox()">
        <ion-icon color="dark" slot="icon-only" name="notifications-outline"></ion-icon>
      </ion-button>
    </div>
  `,
  styles: [
    `
      ion-button {
        --padding-end: 0.5rem;
        --padding-start: 0.5rem;
        font-size: 1.75rem;
      }

      .notification-button {
        position: relative;
      }

      .notification-button-count {
        position: absolute;
        top: 2px;
        right: 2px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 999px;
        background: #eb5757;
        color: white;
        font-size: 0.75rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 99;
      }
    `
  ],
  imports: [IonButton, IonIcon],
  standalone: true
})
export class InboxButtonComponent implements AfterViewInit {
  readonly slot = input<IonAccordion['toggleIconSlot']>();
  private inboxService = inject(InboxService);
  unreadCount = this.inboxService.unreadCount;
  hasUnread = this.inboxService.hasUnread;
  private shakeAnimation?: AnimeInstance;
  private modalController = inject(ModalController);

  constructor() {
    addIcons({ notificationsOutline });
    effect(() => {
      if (this.hasUnread()) {
        this.shakeAnimation?.restart();
      }
    });
  }

  async showInbox(): Promise<void> {
    // Present the InboxComponent in a modal overlay
    const modal = await this.modalController.create({
      component: InboxComponent,
      cssClass: 'inbox-modal',
      breakpoints: [0, 0.5, 1],
      initialBreakpoint: 1,
      backdropDismiss: true
    });
    await modal.present();
  }

  // TODO: When receiving/reading new Braze inbox message, update notification state.
  // Icon should play the shake animation when new unread messages are received.
  //   this.unreadMessages = true;
  //   this.shakeAnimation?.restart();

  ngAfterViewInit(): void {
    this.shakeAnimation = anime({
      targets: '.bell',
      translateX: [
        { value: -5, duration: 50 },
        { value: 5, duration: 50 },
        { value: -5, duration: 50 },
        { value: 5, duration: 50 },
        { value: -5, duration: 50 },
        { value: 5, duration: 50 },
        { value: -5, duration: 50 },
        { value: 5, duration: 50 },
        { value: 0, duration: 50 }
      ],
      easing: 'easeInOutSine',
      duration: 2000,
      autoplay: false
    });
  }
}
