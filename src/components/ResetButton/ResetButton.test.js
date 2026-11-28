import { render, screen } from "@testing-library/react";
import { ResetButton } from ".";
import { confirm } from '../../shared/confirm.js';

jest.mock('../../shared/confirm.js', () => ({
    confirm: jest.fn(),
}));

describe("ResetButton", () => {
    it("renders without crashing", () => {
        const mockResetFunction = jest.fn();
        render(<ResetButton resetToDoItems={mockResetFunction} />);
    });

    it("calls resetToDoItems when clicked", () => {
        confirm.mockReturnValue({ then: (cb) => cb(true) }); // Simulate user confirming the action});
        const mockResetFunction = jest.fn();
        render(<ResetButton resetToDoItems={mockResetFunction} />);

        const button = screen.getByText("Reset List");
        button.click();

        expect(mockResetFunction).toHaveBeenCalled();
    });
});