import type { LinkSuggestionItem } from "../../types";

export function LinkSuggestion({
  links,
  accepted,
  onToggle,
}: {
  links: LinkSuggestionItem[];
  accepted: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  if (!links.length) return null;

  return (
    <div className="link-box">
      <strong style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Possible links between files
      </strong>
      {links.map((link) => {
        const key = `${link.a}.${link.column}=${link.b}.${link.column}`;
        const isOn = accepted[key] !== false;
        return (
          <div key={key} className="link-item">
            <span>
              <code>{link.a}.{link.column}</code> matches <code>{link.b}.{link.column}</code> (
              {link.overlap} overlapping values)
            </span>
            <button type="button" className="btn" onClick={() => onToggle(key)}>
              {isOn ? "Linked ✓ (Click to unlink)" : "Link these files"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
