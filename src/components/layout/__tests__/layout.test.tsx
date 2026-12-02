import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { DoctorCard } from "@/components/doctors/DoctorCard";
import { getDoctorById } from "@/lib/catalog";
import { renderWithProviders } from "@/test/render";

import { MobileNav } from "../SiteHeader";

describe("DoctorCard", () => {
  it("shows name, specialty, languages and actions", async () => {
    await renderWithProviders(<DoctorCard doctor={getDoctorById("sara-moradi")!} />);
    expect(await screen.findByRole("heading", { name: "Dr. Sara Moradi" })).toBeInTheDocument();
    expect(screen.getByText("Orthodontics", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("English, Persian, German")).toBeInTheDocument();
    expect(screen.getByText("Fictional sample profile")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View profile/ })).toHaveAttribute("href", "/en/doctors/sara-moradi");
    expect(screen.getByRole("link", { name: /Book/ })).toHaveAttribute("href", "/en/booking?doctor=sara-moradi");
  });
});

describe("MobileNav", () => {
  it("opens and closes the menu", async () => {
    const user = userEvent.setup();
    await renderWithProviders(<MobileNav />);
    await user.click(await screen.findByRole("button", { name: "Open menu" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Dentists");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
