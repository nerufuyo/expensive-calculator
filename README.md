<img src=".github/banner.jpg" alt="Expensive Calculator: 2 + 2 = Rp 22.498" width="100%">

# Expensive Calculator

| Item | Price |
|---|---:|
| Compute time | Rp 14.999 |
| Platform fee | Rp 7.499 |
| **One answer** | **Rp 22.498** |

You log in, you type a sum, you press `=`, and you get this bill with a QR code to pay it. No payment, no answer.

**Before you complain to your bank**
- It's a joke. No payment happens and there is no backend
- The QR code isn't a real QRIS. It's a picture from `api.qrserver.com` with plain text inside
- It waits for your payment forever. Close the dialog and the answer is gone
- The login is checked in the browser, and the demo account is printed under the form

**How to get it for free:** press another operator instead of `=` and it shows the running total.

To open your own branch: `npm install`, then `npm run dev`. It is all in `src/App.tsx`, with React 19, TypeScript, Vite, Tailwind CSS 4 and Base UI.
