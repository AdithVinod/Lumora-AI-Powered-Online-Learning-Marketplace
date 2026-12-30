import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { RatingLine } from "./Stars";
import { fetchWishlist } from "./wishlistApi";
import WishlistButton from "./WishlistButton";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

export default function Wishlist() {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchWishlist()
      .then(setCourses)
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load your wishlist"),
      );
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!courses) return <p className="text-[#71817A]">Loading…</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#123C35]">
        My wishlist
      </h1>
      {courses.length === 0 ? (
        <div className={`${card} p-10 text-center text-[#71817A]`}>
          <Heart className="mx-auto mb-2" />
          Your wishlist is empty.
          <Link
            to="/student"
            className="mt-3 block font-semibold text-[#168568]"
          >
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((c) => (
            <article
              key={c._id}
              className={`${card} relative flex flex-col overflow-hidden`}
            >
              {c.thumbnail?.url ? (
                <img
                  src={c.thumbnail.url}
                  alt=""
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="aspect-video w-full bg-[#E5F3EC]" />
              )}
              <WishlistButton
                courseId={c._id}
                initial
                className="absolute right-3 top-3"
                onChange={() =>
                  setCourses((list) => list.filter((x) => x._id !== c._id))
                }
              />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <span className="w-fit rounded-full bg-[#E5F3EC] px-2.5 py-1 text-xs font-bold text-[#123C35]">
                  {c.category?.name}
                </span>
                <h3 className="line-clamp-2 font-bold">{c.title}</h3>
                <p className="text-xs text-[#71817A]">{c.tutor?.name}</p>
                <RatingLine average={c.ratingAverage} count={c.ratingCount} />
                <p className="mt-auto font-bold text-[#168568]">
                  {c.price === 0
                    ? "Free"
                    : `₹${Number(c.price).toLocaleString("en-IN")}`}
                </p>
                <Link
                  to={`/student/courses/${c._id}`}
                  className="rounded-xl bg-[#123C35] px-4 py-2 text-center text-sm font-semibold text-white hover:bg-[#168568]"
                >
                  View course
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
