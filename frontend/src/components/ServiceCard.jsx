import { Link } from "react-router-dom";
import Avatar from "./Avatar.jsx";
import Icon from "./Icons.jsx";
import { money } from "../utils/format.js";

export default function ServiceCard({ provider }) {
  const name = provider.user ? provider.user.name : "Provider";

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={name} size="h-12 w-12 text-base" />
        <div className="min-w-0">
          <p className="truncate font-bold">{name}</p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-sea">
            <Icon name="shield" className="h-4 w-4" /> Verified provider
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold">{provider.serviceTitle}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-text">{provider.description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-text">
        <span className="inline-flex items-center gap-1">
          <Icon name="pin" className="h-4 w-4" /> {provider.area}
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="star" className="h-4 w-4 text-saffron" /> {provider.ratingAverage || "New"} ({provider.ratingCount})
        </span>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-sea-soft px-3 py-2 text-sm">
        <span className="font-semibold text-harbor">Trust score</span>
        <span className="font-display text-lg font-bold text-harbor">{provider.trustScore}/100</span>
      </div>

      <div className="mt-auto flex items-center justify-between">
        <p className="font-display text-xl font-bold">{money(provider.price)}</p>
        <Link to={"/book/" + provider._id} className="btn-primary">
          Book now
        </Link>
      </div>
    </div>
  );
}
