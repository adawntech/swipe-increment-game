import { describe, it, expect } from "vite-plus/test";
import { render, screen } from "@testing-library/react";

describe("UI テストの設定", () => {
  it("jest-dom の判定が使える", () => {
    render(<button disabled>押せない</button>);
    expect(screen.getByRole("button", { name: "押せない" })).toBeDisabled();
  });
  it("前のテストの画面が片付いている", () => {
    render(<button>押せる</button>);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button")).toBeEnabled();
  });
});
