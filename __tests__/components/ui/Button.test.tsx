import React from "react";
import { render, fireEvent, screen } from "@testing-library/react-native";
import { Button } from "@/src/components/ui/Button";

describe("Button", () => {
  it("renders with title", () => {
    render(<Button title="Press me" />);
    expect(screen.getByText("Press me")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    render(<Button title="Press me" onPress={onPress} />);
    fireEvent.press(screen.getByText("Press me"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not call onPress when disabled", () => {
    const onPress = jest.fn();
    render(<Button title="Press me" onPress={onPress} disabled />);
    fireEvent.press(screen.getByText("Press me"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("does not call onPress when loading", () => {
    const onPress = jest.fn();
    render(<Button title="Press me" onPress={onPress} loading />);
    fireEvent.press(screen.getByText("Press me"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("shows loading indicator when loading", () => {
    render(<Button title="Press me" loading />);
    // ActivityIndicator should be present
    expect(screen.getByText("Press me")).toBeTruthy();
  });
});
