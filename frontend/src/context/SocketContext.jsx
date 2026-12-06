import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";
import { SERVER_URL } from "../api/axios.js";

const SocketContext = createContext({ socket: null });

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Connect when the user logs in, disconnect when they log out
  useEffect(
    function () {
      if (!user) {
        return;
      }
      const token = localStorage.getItem("sahulat_token");
      const s = io(SERVER_URL, { auth: { token: token } });
      setSocket(s);

      // Show a small popup for every new notification
      s.on("notification:new", function (n) {
        const id = Date.now() + Math.random();
        setToasts(function (list) {
          return list.concat([{ id: id, title: n.title, message: n.message }]);
        });
        setTimeout(function () {
          setToasts(function (list) {
            return list.filter(function (t) {
              return t.id !== id;
            });
          });
        }, 5000);
      });

      return function () {
        s.disconnect();
        setSocket(null);
      };
    },
    [user ? user._id : null]
  );

  return (
    <SocketContext.Provider value={{ socket: socket }}>
      {children}
      <div className="fixed right-4 top-4 z-50 flex w-80 max-w-[90vw] flex-col gap-2">
        {toasts.map(function (t) {
          return (
            <div key={t.id} className="rounded-xl border border-line border-l-4 border-l-saffron bg-white p-3 shadow-lg">
              <p className="text-sm font-bold">{t.title}</p>
              <p className="text-sm text-slate-text">{t.message}</p>
            </div>
          );
        })}
      </div>
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext).socket;
}
