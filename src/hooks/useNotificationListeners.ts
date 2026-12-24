/**
 * @file Hook listener siklus hidup notifikasi (Foreground, Background, Cold-Start) dan deep linking.
 * @layer Hooks
 */

import { type Href, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";

import {
  getInitialNotificationResponse,
  subscribeForegroundNotification,
  subscribeNotificationResponse,
} from "@/services/pushNotificationService";
import type {
  NormalizedNotificationMessage,
  NotificationLifecycleEvent,
  NotificationLifecycleSource,
} from "@/types";
import {
  parseNotificationPayload,
  resolveNotificationRoute,
} from "@/utils/notificationRouting";

/** Nilai kembalian hook `useNotificationListeners`. */
export interface UseNotificationListenersResult {
  lastNotification: NotificationLifecycleEvent | null;
}

type LastNotificationSubscriber = (
  event: NotificationLifecycleEvent | null,
) => void;

let latestNotificationEvent: NotificationLifecycleEvent | null = null;
const subscribers = new Set<LastNotificationSubscriber>();

function publishLastNotification(event: NotificationLifecycleEvent): void {
  latestNotificationEvent = event;
  for (const notify of subscribers) {
    notify(event);
  }
}

function buildLifecycleEvent(
  lifecycle: NotificationLifecycleSource,
  message: NormalizedNotificationMessage,
): NotificationLifecycleEvent {
  const payload = parseNotificationPayload(message.data);
  const targetRoute = resolveNotificationRoute(payload);

  return {
    lifecycle,
    title: message.title ?? "(Tanpa judul)",
    body: message.body ?? "(Tanpa isi pesan)",
    targetRoute,
    receivedAt: Date.now(),
  };
}

/**
 * Mendaftarkan listener notifikasi Foreground, Background tap, dan Cold-Start
 * pada level shell aplikasi (`_layout.tsx`) serta membersihkan subscription saat unmount.
 *
 * @returns Data kejadian notifikasi terakhir yang diterima atau diketuk pengguna.
 */
export function useNotificationListeners(): UseNotificationListenersResult {
  const router = useRouter();
  const [lastNotification, setLastNotification] =
    useState<NotificationLifecycleEvent | null>(latestNotificationEvent);
  const handledResponseIdRef = useRef<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const handleNotificationResponse = (
      lifecycle: Extract<NotificationLifecycleSource, "background" | "cold-start">,
      message: NormalizedNotificationMessage,
    ): void => {
      if (handledResponseIdRef.current === message.identifier) {
        return;
      }
      handledResponseIdRef.current = message.identifier;

      const event = buildLifecycleEvent(lifecycle, message);
      publishLastNotification(event);
      if (!isCancelled) {
        setLastNotification(event);
      }

      router.push(event.targetRoute as Href);
    };

    const removeForeground = subscribeForegroundNotification((message) => {
      const event = buildLifecycleEvent("foreground", message);
      publishLastNotification(event);
      if (!isCancelled) {
        setLastNotification(event);
      }
    });

    const removeResponse = subscribeNotificationResponse((message) => {
      handleNotificationResponse("background", message);
    });

    void getInitialNotificationResponse().then((initialMessage) => {
      if (!isCancelled && initialMessage !== null) {
        handleNotificationResponse("cold-start", initialMessage);
      }
    });

    return () => {
      isCancelled = true;
      removeForeground();
      removeResponse();
    };
  }, [router]);

  return { lastNotification };
}

/**
 * Membaca kejadian notifikasi terakhir dari layar turunan (mis. `/notifications`)
 * tanpa mendaftarkan listener native tambahan.
 *
 * @returns Data notifikasi terakhir yang diterima atau diketuk pengguna.
 */
export function useLastNotification(): NotificationLifecycleEvent | null {
  const [lastNotification, setLastNotification] =
    useState<NotificationLifecycleEvent | null>(latestNotificationEvent);

  useEffect(() => {
    subscribers.add(setLastNotification);
    return () => {
      subscribers.delete(setLastNotification);
    };
  }, []);

  return lastNotification;
}
