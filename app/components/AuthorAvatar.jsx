"use client";
import { useState } from "react";

export default function AuthorAvatar({ alt = "Kunal Gupta" }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="blog-author-avatar" aria-hidden="true">
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/images/kunal-portrait.jpg"
          alt={alt}
          onError={() => setFailed(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
            display: "block",
          }}
        />
      ) : (
        "K"
      )}
    </div>
  );
}
