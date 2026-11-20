/**
 * Mở và đóng hộp thoại có hoạt ảnh. Đóng: đặt data-closing (globals.css chạy hoạt ảnh ra), đợi hết hoạt ảnh của chính hộp thoại rồi mới close(),
 * nên sự kiện close và trả focus vẫn chạy như cũ. Reduce Motion: đóng ngay. Mọi chỗ mở hộp thoại phải dùng openDialog để hủy lượt đóng đang chờ.
 */

const closing = new WeakMap<HTMLDialogElement, object>();

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Đóng hộp thoại. Đang đóng hoặc đã đóng thì không làm gì. */
export function animatedClose(d: HTMLDialogElement | null) {
  if (!d?.open || closing.has(d)) return;
  if (reduced()) {
    d.close();
    return;
  }
  const token = {};
  closing.set(d, token);
  d.dataset.closing = "";
  // Chỉ đợi hoạt ảnh gắn với chính hộp thoại (kể cả nền): spinner con có thể lặp mãi nên không đợi.
  const own = document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.target === d);
  const done = () => {
    if (closing.get(d) !== token) return;
    closing.delete(d);
    delete d.dataset.closing;
    d.close();
  };
  if (own.length === 0) done();
  else Promise.all(own.map((a) => a.finished.catch(() => undefined))).then(done);
}

/** Mở hộp thoại. Đang trong lượt đóng thì hủy lượt đó và chạy lại hoạt ảnh mở. */
export function openDialog(d: HTMLDialogElement | null) {
  if (!d) return;
  closing.delete(d);
  delete d.dataset.closing;
  if (!d.open) d.showModal();
}
