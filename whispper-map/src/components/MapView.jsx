import { useEffect, useState } from "react";
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  MarkerPopup,
  useMap,
} from "@/components/ui/map";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addToGrid, getCellMarkers } from "@/lib/grid";
import { MapRoute } from "@/components/ui/map";
import { generateGridLines } from "@/lib/grid";

const ZOOM_THRESHOLD = 14;

/* =========================
   HANDLER: CLICK MAP
========================= */
function GhostHandler({ onClick }) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;

    const handleClick = (e) => {
      const { lng, lat } = e.lngLat;

      map.flyTo({
        center: [lng, lat],
        zoom: 16,
        duration: 800,
      });

      onClick({ lng, lat });
    };

    map.on("click", handleClick);
    return () => map.off("click", handleClick);
  }, [map, isLoaded, onClick]);

  return null;
}

/* =========================
   TRACK ZOOM
========================= */
function MapZoomTracker({ onZoomChange }) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;

    const updateZoom = () => {
      onZoomChange(map.getZoom());
    };

    updateZoom();
    map.on("move", updateZoom);

    return () => map.off("move", updateZoom);
  }, [map, isLoaded, onZoomChange]);

  return null;
}

/* =========================
   GRID OVERLAY
========================= */
function GridOverlay() {
  const { map, isLoaded } = useMap();
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (!map || !isLoaded) return;

    const updateGrid = () => {
      if (map.getZoom() < ZOOM_THRESHOLD) {
        setLines([]);
        return;
      }

      const bounds = map.getBounds();

      const b = [
        [bounds.getWest(), bounds.getSouth()],
        [bounds.getEast(), bounds.getNorth()],
      ];

      setLines(generateGridLines(b));
    };

    updateGrid();
    map.on("move", updateGrid);

    return () => map.off("move", updateGrid);
  }, [map, isLoaded]);

  return (
    <>
      {lines.map((line, i) => (
        <MapRoute
          key={i}
          coordinates={line}
          color="#a855f7"
          width={1}
          opacity={0.3}
          dashArray={[2, 4]}
        />
      ))}
    </>
  );
}

/* =========================
   MAIN COMPONENT
========================= */
export default function MapView() {
  const [ghost, setGhost] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [song, setSong] = useState("");
  const [message, setMessage] = useState("");

  const [grid, setGrid] = useState({});
  const [zoom, setZoom] = useState(12);

  const allWhispers = Object.values(grid).flat();

  const handleSubmit = () => {
    if (!ghost || !song.trim() || !message.trim()) return;

    const newWhisper = {
      id: Date.now(),
      lng: ghost.lng,
      lat: ghost.lat,
      song,
      message,
      likes: 0,
    };

    setGrid((prev) => addToGrid(prev, newWhisper));

    setGhost(null);
    setDialogOpen(false);
    setSong("");
    setMessage("");
  };

  return (
    <div className="h-screen w-screen bg-black">
      <Map center={[106.8456, -6.2088]} zoom={12}>
        <MapZoomTracker onZoomChange={setZoom} />
        <MapControls />
        <GhostHandler onClick={setGhost} />

        <GridOverlay />

        {/* =========================
            MARKERS
        ========================= */}
        <>
          {zoom < ZOOM_THRESHOLD
            ? getCellMarkers(grid).map((cell) => (
                <MapMarker
                  key={cell.cellId}
                  longitude={cell.lng}
                  latitude={cell.lat}
                >
                  <MarkerContent>
                    <div className="relative">
                      <div className="w-5 h-5 bg-purple-500 rounded-full border-2 border-white shadow-lg" />
                      {cell.count > 1 && (
                        <div className="absolute -top-2 -right-2 text-[10px] bg-white text-black rounded-full px-1.5 py-0.5 font-bold">
                          {cell.count}
                        </div>
                      )}
                    </div>
                  </MarkerContent>
                </MapMarker>
              ))
            : allWhispers.map((w) => (
                <MapMarker key={w.id} longitude={w.lng} latitude={w.lat}>
                  <MarkerContent>
                    <div className="w-4 h-4 bg-purple-500 rounded-full border-2 border-white shadow-lg" />
                  </MarkerContent>

                  <MarkerPopup className="p-0">
                    <Card className="w-64 bg-zinc-900 text-white rounded-lg shadow-xl border border-white/10 p-4">
                      <p className="text-sm font-semibold">{w.song}</p>
                      <p className="text-xs text-zinc-400">{w.message}</p>
                    </Card>
                  </MarkerPopup>
                </MapMarker>
              ))}

          {/* Ghost */}
          {ghost && (
            <MapMarker longitude={ghost.lng} latitude={ghost.lat}>
              <MarkerContent>
                <div className="w-4 h-4 bg-white rounded-full border-2 border-black animate-pulse shadow-lg" />
              </MarkerContent>

              <MarkerPopup className="p-0">
                <Card className="w-64 bg-zinc-900 text-white rounded-lg shadow-xl border border-white/10 p-5">
                  <div className="flex flex-col gap-4">
                    <p className="text-sm font-medium">Leave a whisper here?</p>

                    <Button
                      size="sm"
                      className="w-full rounded-md bg-white text-black hover:bg-zinc-200"
                      onClick={() => setDialogOpen(true)}
                    >
                      Leave a Whisper
                    </Button>
                  </div>
                </Card>
              </MarkerPopup>
            </MapMarker>
          )}
        </>
      </Map>

      {/* =========================
          MODAL
      ========================= */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-gradient-to-br from-zinc-950 to-black text-white border border-zinc-800 rounded-2xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              Leave a Whisper
            </DialogTitle>
            <p className="text-xs text-zinc-400 mt-1">
              Tie a memory to this place.
            </p>
          </DialogHeader>

          <div className="flex flex-col gap-5 mt-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-zinc-400">Song</label>
              <input
                value={song}
                onChange={(e) => setSong(e.target.value)}
                placeholder="What song belongs here?"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-white transition"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-zinc-400">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What does this place remember?"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm outline-none resize-none focus:border-white transition"
                rows={4}
              />
            </div>

            <Button
              onClick={handleSubmit}
              className="rounded-lg bg-white text-black hover:bg-zinc-200"
            >
              Post Whisper
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
