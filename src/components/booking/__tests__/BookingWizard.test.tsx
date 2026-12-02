import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { BookingApi } from "@/features/booking/api";
import { DEFAULT_SLOT_RULES } from "@/lib/booking/config";
import { bookingWindow } from "@/lib/booking/slots";
import { addDays } from "@/lib/booking/time";
import { renderWithProviders } from "@/test/render";

import { BookingWizard } from "../BookingWizard";

// A fake backend: the second day in the window is open with two times, one booked.
function makeApi(overrides: Partial<BookingApi> = {}): BookingApi {
  const { first } = bookingWindow(DEFAULT_SLOT_RULES, new Date());
  const openDay = addDays(first, 1);
  return {
    getAvailabilityRange: vi.fn(async ({ from, to }) => {
      const days: Record<string, { status: "available" | "closed"; availableCount: number }> = {};
      for (let d = from; d <= to; d = addDays(d, 1)) days[d] = d === openDay ? { status: "available", availableCount: 1 } : { status: "closed", availableCount: 0 };
      return { ok: true as const, data: { timeZone: "Asia/Tehran", days } };
    }),
    getDaySlots: vi.fn(async ({ date }) => ({
      ok: true as const,
      data: {
        timeZone: "Asia/Tehran",
        date,
        slots: [
          { startAt: `${date}T05:30:00.000Z`, endAt: `${date}T06:00:00.000Z`, time: "09:00", status: "booked" as const, doctorIds: [] },
          { startAt: `${date}T06:30:00.000Z`, endAt: `${date}T07:00:00.000Z`, time: "10:00", status: "available" as const, doctorIds: ["leila-karimi"] },
        ],
      },
    })),
    createAppointment: vi.fn(async () => ({ ok: true as const, data: { reference: "DNT-7KQ2-M9XP", accessToken: "x".repeat(43) } })),
    getAppointment: vi.fn(),
    cancelAppointment: vi.fn(),
    rescheduleAppointment: vi.fn(),
    ...overrides,
  };
}

async function walkToReview(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByTestId("service-general"));
  await user.click(await screen.findByTestId("doctor-leila-karimi"));
  const open = await waitFor(() => {
    const el = document.querySelector<HTMLButtonElement>('[data-status="available"]');
    if (!el) throw new Error("no open day yet");
    return el;
  });
  await user.click(open);
  const slots = await screen.findAllByTestId("time-slot");
  expect(slots[0]).toBeDisabled(); // booked
  await user.click(slots[1]!);
}

describe("BookingWizard", () => {
  it("walks through all steps and confirms the booking", async () => {
    const api = makeApi();
    const onBooked = vi.fn();
    const user = userEvent.setup();
    await renderWithProviders(<BookingWizard onBooked={onBooked} />, { api });

    await walkToReview(user);
    // Validation errors are shown and block progress
    await user.click(screen.getByRole("button", { name: "Review booking" }));
    expect(await screen.findByText("Please enter your full name.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Full name"), "Test Patient");
    await user.type(screen.getByLabelText("Phone number"), "+98 912 000 1111");
    await user.click(screen.getByRole("button", { name: "Review booking" }));

    expect(await screen.findByRole("heading", { name: "Review and confirm" })).toBeInTheDocument();
    expect(screen.getByText("Test Patient")).toBeInTheDocument();
    await user.click(screen.getByTestId("confirm-booking"));

    await waitFor(() => expect(onBooked).toHaveBeenCalledWith({ reference: "DNT-7KQ2-M9XP", accessToken: "x".repeat(43) }));
    expect(api.createAppointment).toHaveBeenCalledWith(
      expect.objectContaining({ serviceId: "general", doctorId: "leila-karimi", locale: "en", patient: expect.objectContaining({ name: "Test Patient" }) }),
    );
  });

  it("shows a loading state and returns to time selection when the slot was taken", async () => {
    let resolve: (v: Awaited<ReturnType<BookingApi["createAppointment"]>>) => void = () => {};
    const api = makeApi({ createAppointment: vi.fn(() => new Promise<Awaited<ReturnType<BookingApi["createAppointment"]>>>((r) => (resolve = r))) });
    const onBooked = vi.fn();
    const user = userEvent.setup();
    await renderWithProviders(<BookingWizard onBooked={onBooked} />, { api });

    await walkToReview(user);
    await user.type(screen.getByLabelText("Full name"), "Test Patient");
    await user.type(screen.getByLabelText("Phone number"), "09120001111");
    await user.click(screen.getByRole("button", { name: "Review booking" }));
    await user.click(await screen.findByTestId("confirm-booking"));

    expect(screen.getByTestId("confirm-booking")).toBeDisabled();
    expect(within(screen.getByTestId("confirm-booking")).getByText("Confirming your booking…")).toBeInTheDocument();

    resolve({ ok: false, code: "SLOT_TAKEN" });
    expect(await screen.findByRole("heading", { name: "Pick a time" })).toBeInTheDocument();
    expect(onBooked).not.toHaveBeenCalled();
  });

  it("only offers doctors who provide the chosen service", async () => {
    const user = userEvent.setup();
    await renderWithProviders(<BookingWizard onBooked={vi.fn()} />, { api: makeApi() });
    await user.click(await screen.findByTestId("service-root-canal"));
    expect(await screen.findByTestId("doctor-arash-tehrani")).toBeInTheDocument();
    expect(screen.queryByTestId("doctor-leila-karimi")).not.toBeInTheDocument();
    expect(screen.getByTestId("doctor-any")).toBeInTheDocument();
  });

  it("renders in Persian with translated validation", async () => {
    const user = userEvent.setup();
    await renderWithProviders(<BookingWizard onBooked={vi.fn()} />, { api: makeApi(), locale: "fa" });
    expect(await screen.findByRole("heading", { name: "به چه خدمتی نیاز دارید؟" })).toBeInTheDocument();
    await walkToReview(user);
    await user.click(screen.getByRole("button", { name: "مرور نوبت" }));
    expect(await screen.findByText("لطفاً نام و نام خانوادگی را وارد کنید.")).toBeInTheDocument();
  });
});
