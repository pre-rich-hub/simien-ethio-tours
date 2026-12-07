// Startup file for the cPanel (CloudLinux Node.js selector) app.
//
// The host reports 32 cores but caps the account at 100 threads (NPROC), so
// cap Prisma's tokio pool and libuv's pool before anything loads.
process.env.TOKIO_WORKER_THREADS = process.env.TOKIO_WORKER_THREADS || "2";
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || "2";

// The backend is ESM; Passenger loads a CommonJS startup file.
import("./dist/server.js").catch((err) => {
  console.error(err);
  process.exit(1);
});
