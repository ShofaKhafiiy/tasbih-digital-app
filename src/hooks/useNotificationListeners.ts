/**
 * @file Hook listener siklus hidup notifikasi (Foreground, Background, Cold-Start) dan deep linking.
 * @layer Hooks
 */

import { type Href, useRootNavigationState, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";

import {
  getInitialNotificationResponse,
  getNotificationDeviceStatus,
  registerForPushNotificationsAsync,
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
 * Navigasi deep link ditunda sampai root navigator dan autentikasi siap.
 *
 * @param canNavigate - Bernilai `true` setelah sesi, hidrasi, dan guard rute siap menavigasi.
 * @returns Data kejadian notifikasi terakhir yang diterima atau diketuk pengguna.
 */
export function useNotificationListeners(
  canNavigate = true,
): UseNotificationListenersResult {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const navReady = Boolean(rootNavigationState?.key);
  const isReadyToNavigate = canNavigate && navReady;

  const [lastNotification, setLastNotification] =
    useState<NotificationLifecycleEvent | null>(latestNotificationEvent);
  const handledResponseIdRef = useRef<string | null>(null);
  const pendingRouteRef = useRef<string | null>(null);
  const isReadyRef = useRef<boolean>(isReadyToNavigate);
  const silentRegisteredRef = useRef<boolean>(false);

  useEffect(() => {
    if (!canNavigate || silentRegisteredRef.current) {
      return;
    }
    silentRegisteredRef.current = true;
    void getNotificationDeviceStatus().then((status) => {
      if (status.isPhysicalDevice && status.permissionStatus === "granted") {
        void registerForPushNotificationsAsync();
      }
    });
  }, [canNavigate]);

  useEffect(() => {
    isReadyRef.current = isReadyToNavigate;
    if (!isReadyToNavigate || pendingRouteRef.current === null) {
      return;
    }
    const target = pendingRouteRef.current;
    pendingRouteRef.current = null;
    router.push(target as Href);
  }, [isReadyToNavigate, router]);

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

      if (isReadyRef.current) {
        router.push(event.targetRoute as Href);
      } else {
        pendingRouteRef.current = event.targetRoute;
      }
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
