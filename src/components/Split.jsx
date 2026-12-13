/*
 * Splits text into words (or characters) wrapped for 3D flip reveals.
 * Screen readers get the plain text via aria-label.
 */
export default function Split({ text, as: Tag = "span", chars = false, className = "", ...rest }) {
  const words = text.split(" ");
  return (
    <Tag className={className} aria-label={text} {...rest}>
      {words.map((word, wi) => (
        <span className="w" aria-hidden="true" key={wi}>
          {chars ? (
            word.split("").map((c, ci) => (
              <span className="wi" key={ci}>
                {c}
              </span>
            ))
          ) : (
            <span className="wi">{word}</span>
          )}
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
