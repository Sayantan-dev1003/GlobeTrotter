import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import { Button } from "../components/ui/Button";

export default function PublicSharedTrip() {
  const { shareToken } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copying, setCopying] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(
          `/api/v1/public/itineraries/${encodeURIComponent(shareToken)}`
        );
        const result = await response.json();
        if (!response.ok || !result.data) {
          throw new Error(result.error?.message || "This shared itinerary is unavailable.");
        }
        if (!cancelled) setPayload(result.data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Unable to load this shared itinerary.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [shareToken]);

  const copyToMyTrips = async () => {
    try {
      setCopying(true);
      setNotice("");
      const response = await fetch(
        `/api/v1/public/itineraries/${encodeURIComponent(shareToken)}/copy`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({}),
        }
      );
      const result = await response.json();
      if (response.status === 401) {
        navigate("/login");
        return;
      }
      if (!response.ok || !result.data?.tripId) {
        throw new Error(result.error?.message || "Unable to copy this itinerary.");
      }
      navigate(`/trips/${result.data.tripId}`);
    } catch (err) {
      setNotice(err.message || "Unable to copy this itinerary.");
    } finally {
      setCopying(false);
    }
  };

  const trip = payload?.trip;
  const stops = payload?.stops || [];

  return (
    <AppLayout title="Shared Itinerary" subtitle="A travel plan shared with you by the GlobeTrotter community.">
      <div className="mx-auto w-full max-w-5xl space-y-6 p-4 pb-24 lg:p-8">
        {loading ? (
          <div className="py-20 text-center text-sm text-secondary-text">Loading shared itinerary…</div>
        ) : error ? (
          <section className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold text-primary-text">This link is unavailable</h2>
            <p className="mt-2 text-sm text-secondary-text">{error}</p>
            <Button className="mt-4" onClick={() => navigate("/public-itineraries")}>Browse public itineraries</Button>
          </section>
        ) : (
          <>
            <section className="overflow-hidden rounded-3xl border border-border bg-surface">
              {trip.coverPhotoUrl && (
                <img src={trip.coverPhotoUrl} alt="" className="h-56 w-full object-cover" />
              )}
              <div className="space-y-3 p-6">
                <h2 className="text-2xl font-bold text-primary-text">{trip.name}</h2>
                {trip.description && <p className="text-sm text-secondary-text">{trip.description}</p>}
                <p className="text-sm text-secondary-text">
                  {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}
                </p>
                <Button onClick={copyToMyTrips} disabled={copying}>
                  {copying ? "Copying itinerary…" : "Copy to my trips"}
                </Button>
                {notice && <p role="alert" className="text-sm text-red-600">{notice}</p>}
              </div>
            </section>

            <div className="space-y-4">
              {stops.map((stop) => (
                <section key={stop.id} className="rounded-2xl border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-secondary-text">Stop {stop.order}</p>
                      <h3 className="text-lg font-bold text-primary-text">
                        {stop.city?.name}, {stop.city?.country_name}
                      </h3>
                    </div>
                    <p className="text-xs text-secondary-text">
                      {new Date(stop.startDate).toLocaleDateString()} – {new Date(stop.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  {stop.activities?.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {stop.activities.map((activity) => (
                        <div key={activity.id} className="rounded-xl bg-background p-3">
                          <div className="flex flex-wrap justify-between gap-2">
                            <p className="text-sm font-semibold text-primary-text">{activity.name}</p>
                            <p className="text-xs text-secondary-text">
                              {new Date(activity.date).toLocaleDateString()}
                              {activity.startTime ? ` · ${activity.startTime}–${activity.endTime}` : ""}
                            </p>
                          </div>
                          {activity.estimatedCost != null && (
                            <p className="mt-1 text-xs text-secondary-text">
                              Estimated cost: {Number(activity.estimatedCost).toLocaleString()} {activity.currencyCode || ""}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-secondary-text">No activities listed for this stop.</p>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
