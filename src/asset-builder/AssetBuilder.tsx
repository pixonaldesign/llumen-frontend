import { useState } from "react";
import { createPortal } from "react-dom";
import CreateComponentPopup from "./CreateComponentPopup";
import EditComponentModal from "./EditComponentModal";
import { SCOPE_CLASS, UNTITLED_ASSET_LABEL } from "./host";
import "./styles.css";

/** Where the builder opens: naming the asset, picking its visual, or configuring `visualId` straight away. */
export type AssetBuilderStart = { at: "name" } | { at: "visuals" } | { at: "settings"; visualId: string };

const FROM_THE_TOP: AssetBuilderStart = { at: "name" };

/** Create → Asset: name the asset, then open the builder. The command palette can start further in. */
export default function AssetBuilder({
  start = FROM_THE_TOP,
  onClose,
}: {
  start?: AssetBuilderStart;
  onClose: () => void;
}) {
  const [draftName, setDraftName] = useState<string | null>(start.at === "name" ? null : UNTITLED_ASSET_LABEL);

  return createPortal(
    <div className={SCOPE_CLASS} data-theme="dark" style={{ display: "contents" }}>
      {draftName === null ? (
        <CreateComponentPopup onClose={onClose} onEditComponent={setDraftName} />
      ) : (
        <EditComponentModal
          componentName={draftName}
          startAt={start.at === "name" ? "source" : start.at}
          startVisualId={start.at === "settings" ? start.visualId : undefined}
          creating
          onClose={onClose}
        />
      )}
    </div>,
    document.body,
  );
}
