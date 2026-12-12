import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { readinessHandlers } from "@tests/support/api-handlers";
import { mswServer } from "@tests/support/msw-server";
import { renderWithProviders } from "@tests/support/render-with-providers";
import { SystemStatusCard } from "./SystemStatusCard";

describe("SystemStatusCard", () => {
  it("lists every dependency when the API is ready", async () => {
    mswServer.use(readinessHandlers.ready());

    renderWithProviders(<SystemStatusCard />);

    expect(await screen.findByText("Sẵn sàng")).toBeInTheDocument();
    expect(screen.getByText("database")).toBeInTheDocument();
    expect(screen.getByText("redis")).toBeInTheDocument();
    expect(screen.getAllByText("Hoạt động")).toHaveLength(2);
  });

  it("shows the failing dependencies when the API is not ready", async () => {
    mswServer.use(readinessHandlers.notReady());

    renderWithProviders(<SystemStatusCard />);

    expect(await screen.findByText("Chưa sẵn sàng")).toBeInTheDocument();
    expect(screen.getByText("redis")).toBeInTheDocument();
    expect(screen.getByText("Lỗi")).toBeInTheDocument();
  });

  it("offers a retry when the API cannot be reached", async () => {
    mswServer.use(readinessHandlers.unreachable());
    renderWithProviders(<SystemStatusCard />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Không kết nối được tới API.");

    mswServer.use(readinessHandlers.ready());
    await userEvent.click(screen.getByRole("button", { name: "Thử lại" }));

    expect(await screen.findByText("Sẵn sàng")).toBeInTheDocument();
  });
});
