"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getEffectivePrice, getProductById } from "@/data/products";

const FREE_SHIPPING_THRESHOLD = 150;

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    announce,
  } = useStore();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const animateClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 450)),
        ]);
      }
      dialog.removeAttribute("data-closing");
    }

    if (dialog.open) {
      dialog.close();
    }
  }, []);

  // Sync React state with native <dialog> showModal() / animated close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isCartOpen && !dialog.open) {
      dialog.removeAttribute("data-closing");
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      void animateClose();
    }
  }, [animateClose, isCartOpen]);

  const handleNativeCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    closeCart();
  };

  const handleNativeClose = () => {
    setOrderPlaced(false);
    closeCart();
  };

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    if (e.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        closeCart();
      }
    }
  };

  const handleSimulatedCheckout = () => {
    clearCart();
    setOrderPlaced(true);
    announce("Demo order placed successfully.");
  };

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartSubtotal
  );
  const shippingProgress = Math.min(
    100,
    Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      onCancel={handleNativeCancel}
      onClose={handleNativeClose}
      onClick={handleDialogClick}
      aria-labelledby="cart-dialog-title"
      className="cart-drawer-dialog fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md border-l border-zinc-200 bg-white p-0 text-zinc-950 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-orange-600" aria-hidden="true" />
            <h1 id="cart-dialog-title" className="text-lg font-bold tracking-tight">
              Your Bag{" "}
              <span className="font-mono text-sm font-medium text-zinc-500">
                ({cartCount})
              </span>
            </h1>
          </div>

          <button
            type="button"
            autoFocus
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && !orderPlaced && (
          <div className="border-b border-zinc-200 bg-zinc-50 px-6 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {remainingForFreeShipping === 0 ? (
                <span className="text-emerald-600 dark:text-emerald-400">
                  Unlocked free express shipping on this order.
                </span>
              ) : (
                <>
                  Add{" "}
                  <span className="font-mono font-semibold text-orange-600 dark:text-orange-400">
                    ${remainingForFreeShipping.toLocaleString()}
                  </span>{" "}
                  more for free express shipping.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-orange-600 transition-all duration-500 ease-out"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderPlaced ? (
            <div className="animate-fade-up flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2
                className="h-12 w-12 text-emerald-500"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-xl font-bold tracking-tight">
                Demo Order Confirmed
              </h2>
              <p className="mt-2 max-w-xs text-sm text-zinc-600 dark:text-zinc-400">
                No payment was processed—this is a simulated checkout flow for your
                personal Next.js project.
              </p>
              <Link
                href="/catalog"
                onClick={closeCart}
                className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-orange-600 dark:bg-white dark:text-zinc-950"
              >
                Continue Browsing
              </Link>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-900">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold">Your bag is empty</h2>
              <p className="mt-1.5 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
                Explore laptops, spatial audio, monitors, and creator gear to test
                the persistent cart.
              </p>
              <Link
                href="/catalog"
                onClick={closeCart}
                className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-orange-600 dark:bg-white dark:text-zinc-950"
              >
                Explore Catalog
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                const variant = product.variants.find(
                  (v) => v.id === item.variantId
                );
                const unitPrice = getEffectivePrice(product, item.variantId);

                return (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="flex gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={closeCart}
                      className={`flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl ${
                        product.imageStyle === "studio"
                          ? "bg-white p-2"
                          : "bg-zinc-900"
                      }`}
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={80}
                        height={64}
                        className={`h-full w-full ${
                          product.imageStyle === "studio"
                            ? "object-contain"
                            : "object-cover"
                        }`}
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/products/${product.slug}`}
                            onClick={closeCart}
                            className="text-sm font-semibold hover:text-orange-600 dark:hover:text-orange-400"
                          >
                            {product.name}
                          </Link>
                          {variant && (
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              {variant.name}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.productId, item.variantId)
                          }
                          aria-label={`Remove ${product.name} from bag`}
                          className="rounded-full p-1 text-zinc-400 transition-colors hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-950">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity - 1
                              )
                            }
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center font-mono text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity + 1
                              )
                            }
                            aria-label={`Increase quantity of ${product.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-bold">
                          ${(unitPrice * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && !orderPlaced && (
          <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
              <span className="font-mono text-lg font-bold">
                ${cartSubtotal.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Simulated checkout — cart persists locally in your browser.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleSimulatedCheckout}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-orange-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-500"
              >
                Demo Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
