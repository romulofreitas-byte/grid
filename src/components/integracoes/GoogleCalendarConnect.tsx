"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IntegracoesFocusHeader } from "@/components/integracoes/IntegracoesFocusHeader";
import { Button } from "@/components/ui/Button";
import { COPY } from "@/lib/copy";
import { CRM_ACTIVITY_KIND_LABELS } from "@/lib/crm/activity";
import { CRM_ACTIVITY_KINDS, type CrmActivityKind } from "@/lib/crm/types";
import type { GoogleCalendarPublic } from "@/lib/integrations/google-calendar";
import { getHubItem } from "@/lib/integrations/hub";

type Flash = "ok" | "denied" | "error" | "unconfigured";

export function GoogleCalendarConnect() {
  const queryClient = useQueryClient();
  const [flash, setFlash] = useState<Flash | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const item = getHubItem("google-calendar");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("gcal");
    if (
      value === "ok" ||
      value === "denied" ||
      value === "error" ||
      value === "unconfigured"
    ) {
      setFlash(value);
    }
    if (value) {
      params.delete("gcal");
      const next = `${window.location.pathname}${params.size ? `?${params}` : ""}`;
      window.history.replaceState({}, "", next);
    }
  }, []);

  const statusQuery = useQuery({
    queryKey: ["google-calendar"],
    queryFn: async () => {
      const res = await fetch("/api/integrations/google-calendar");
      const json = (await res.json().catch(() => null)) as
        | (GoogleCalendarPublic & { error?: string })
        | null;
      if (!res.ok) throw new Error(json?.error || "calendar");
      return json as GoogleCalendarPublic;
    },
  });

  const data = statusQuery.data;
  const connected = data?.status === "active" || data?.status === "error";
  const status = !data
    ? undefined
    : data.status === "active"
      ? data.email || COPY.integracoesStatusConnected
      : data.status === "error"
        ? COPY.integracoesStatusReconnect
        : COPY.integracoesStatusNone;

  async function saveKinds(next: CrmActivityKind[]) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/integrations/google-calendar", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled_kinds: next }),
      });
      const json = (await res.json().catch(() => null)) as
        | GoogleCalendarPublic
        | { error?: string }
        | null;
      if (!res.ok) {
        setError(
          json && "error" in json && json.error
            ? json.error
            : COPY.integracoesGoogleFlashError,
        );
        return;
      }
      queryClient.setQueryData(["google-calendar"], json);
    } finally {
      setBusy(false);
    }
  }

  async function disconnect() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/integrations/google-calendar", {
        method: "DELETE",
      });
      if (!res.ok) {
        setError(COPY.integracoesGoogleFlashError);
        return;
      }
      const json = (await res.json()) as GoogleCalendarPublic;
      queryClient.setQueryData(["google-calendar"], json);
    } finally {
      setBusy(false);
    }
  }

  function toggleKind(kind: CrmActivityKind) {
    const current = data?.enabled_kinds ?? [];
    const next = current.includes(kind)
      ? current.filter((item) => item !== kind)
      : [...current, kind];
    void saveKinds(next);
  }

  return (
    <div className="mt-3 space-y-4">
      <IntegracoesFocusHeader
        item={item}
        title={COPY.integracoesGoogleTitle}
        status={status}
      />
      <p className="max-w-xl text-sm text-podium-muted">{COPY.integracoesGoogleLead}</p>
      {flash === "ok" ? (
        <p className="text-sm text-podium-white">{COPY.integracoesGoogleOk}</p>
      ) : null}
      {flash === "denied" ? (
        <p className="text-sm text-podium-muted">{COPY.integracoesGoogleDenied}</p>
      ) : null}
      {flash === "error" ? (
        <p className="text-sm text-podium-muted">{COPY.integracoesGoogleFlashError}</p>
      ) : null}
      {statusQuery.isError ? (
        <p className="text-sm text-podium-muted">{statusQuery.error.message}</p>
      ) : null}
      {data && data.configured === false ? (
        <p className="text-sm text-podium-muted">{COPY.integracoesGoogleNotConfigured}</p>
      ) : null}
      {data?.status === "error" ? (
        <p className="text-sm text-podium-muted">{COPY.integracoesGoogleError}</p>
      ) : null}
      {error ? <p className="text-sm text-podium-muted">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        {data?.configured ? (
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              window.location.href = "/api/integrations/google-calendar/oauth";
            }}
          >
            {connected
              ? COPY.integracoesGoogleReconnect
              : COPY.integracoesGoogleConnect}
          </Button>
        ) : null}
        {connected ? (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => {
              void disconnect();
            }}
          >
            {COPY.integracoesGoogleDisconnect}
          </Button>
        ) : null}
      </div>
      {connected && data ? (
        <fieldset className="space-y-2" disabled={busy}>
          <legend className="text-sm font-semibold text-podium-white">
            {COPY.integracoesGoogleKinds}
          </legend>
          <p className="text-xs text-podium-muted">{COPY.integracoesGoogleKindsHint}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {CRM_ACTIVITY_KINDS.map((kind) => (
              <label
                key={kind}
                className="flex items-center gap-2 text-sm text-podium-white"
              >
                <input
                  type="checkbox"
                  className="accent-podium-yellow"
                  checked={data.enabled_kinds.includes(kind)}
                  onChange={() => toggleKind(kind)}
                />
                {CRM_ACTIVITY_KIND_LABELS[kind]}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </div>
  );
}
