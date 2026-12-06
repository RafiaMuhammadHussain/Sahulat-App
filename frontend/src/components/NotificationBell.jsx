import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useSocket } from "../context/SocketContext.jsx";
import { dateTime } from "../utils/format.js";
import Icon from "./Icons.jsx";

export default function NotificationBell() {
  const socket = useSocket();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  function load() {
    api.get("/notifications").then(function (res) {
      setItems(res.data.notifications);
      setUnread(res.data.unreadCount);
    });
  }

  useEffect(function () {
    load();
  }, []);

  // New notification arrives live
  useEffect(
    function () {
      if (!socket) return;
      function onNew(n) {
        setItems(function (list) {
          return [n].concat(list);
        });
        setUnread(function (count) {
          return count + 1;
        });
      }
      socket.on("notification:new", onNew);
      return function () {
        socket.off("notification:new", onNew);
      };
    },
    [socket]
  );

  function openItem(item) {
    if (!item.isRead) {
      api.patch("/notifications/" + item._id + "/read").then(function () {
        setItems(function (list) {
          return list.map(function (n) {
            return n._id === item._id ? Object.assign({}, n, { isRead: true }) : n;
          });
        });
        setUnread(function (count) {
          return Math.max(0, count - 1);
        });
      });
    }
    if (item.booking) {
      setOpen(false);
      navigate("/bookings/" + item.booking);
    }
  }

  function markAll() {
    api.patch("/notifications/read-all").then(function () {
      setItems(function (list) {
        return list.map(function (n) {
          return Object.assign({}, n, { isRead: true });
        });
      });
      setUnread(0);
    });
  }

  return (
    <div className="relative">
      <button
        onClick={function () {
          setOpen(!open);
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white hover:bg-mist"
        aria-label="Notifications"
      >
        <Icon name="bell" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-xs font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-xl border border-line bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-bold">Notifications</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs font-semibold text-sea hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && <p className="p-4 text-sm text-slate-text">You have no notifications yet.</p>}
            {items.map(function (item) {
              return (
                <button
                  key={item._id}
                  onClick={function () {
                    openItem(item);
                  }}
                  className={"block w-full border-b border-line px-4 py-3 text-left hover:bg-mist " + (item.isRead ? "" : "bg-sea-soft/50")}
                >
                  <p className="text-sm font-bold">{item.title}</p>
                  <p className="text-sm text-slate-text">{item.message}</p>
                  <p className="mt-1 text-xs text-slate-text">{dateTime(item.createdAt)}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
