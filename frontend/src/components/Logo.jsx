// import { Link } from "react-router-dom";

// export default function Logo({
//   full = false, // true = use the logo that already contains the name
//   onDark = false, // true = place on a dark background (adds a white chip)
//   textClass = "text-forest",
//   size = 32,
//   className = "",
// }) {
//   const img = (
//     <img
//       src={full ? "/logo_with_text.svg" : "/logo.svg"}
//       alt={full ? "Lumora" : ""}
//       height={size}
//       className="w-auto"
//       onError={(e) => (e.currentTarget.style.display = "none")}
//     />
//   );

//   return (
//     <Link to="/" className={`inline-flex items-center gap-2 ${className}`}>
//       {onDark ? <span className="rounded-lg bg-white p-1.5">{img}</span> : img}
//       {!full && (
//         <span className={`font-display text-2xl font-bold ${textClass}`}>
//           Lumora
//         </span>
//       )}
//     </Link>
//   );
// }

import { Link } from "react-router-dom";

export default function Logo({
  full = false,
  onDark = false,
  textClass = "text-forest",
  size = 32,
  className = "",
}) {
  const img = (
    <img
      src={full ? "/logo_with_text.svg" : "/logo.svg"}
      alt={full ? "Lumora" : ""}
      height={size}
      className="w-auto"
      onError={(e) => (e.currentTarget.style.display = "none")}
    />
  );

  return (
    <Link to="/" className={`inline-flex items-center gap-2 ${className}`}>
      {onDark ? <span className="rounded-lg bg-white p-1.5">{img}</span> : img}
      {!full && (
        <span className={`font-display text-2xl font-bold ${textClass}`}>
          Lumora
        </span>
      )}
    </Link>
  );
}
