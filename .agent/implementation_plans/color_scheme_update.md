# Color Scheme Update Plan

## Objective
Update the application's color scheme to the user-provided palette:
-   **Light Teal**: `#91C6BC` (rgb(145, 198, 188))
-   **Medium Teal**: `#4B9DA9` (rgb(75, 157, 169))
-   **Cream**: `#F6F3C2` (rgb(246, 243, 194))
-   **Burnt Orange**: `#E37434` (rgb(227, 116, 52))

## Changes Implemented

### 1. Global Variables (`src/styles/variables.css`)
-   Updated CSS variables to map to the new palette.
    -   `--cozy-cream` -> `#F6F3C2`
    -   `--bg-primary` -> `#F6F3C2`
    -   `--text-primary` -> `#4B9DA9` (Medium Teal)
    -   `--text-secondary` -> `#91C6BC` (Light Teal)
    -   `--accent-color` / `--hard-color` -> `#E37434` (Orange)
    -   `--easy-color` -> `#91C6BC`
    -   `--medium-color` -> `#4B9DA9`

### 2. Component Updates (Hardcoded Color Fixes)
-   **`ManagerMode.jsx`**:
    -   Replaced hardcoded Trophy/Candy backgrounds with `var(--cozy-cream)` and `rgba(227, 116, 52, 0.2)`.
    -   Updated "Today" column highlight to use `var(--cozy-cream)`.
-   **`Layout.jsx`**:
    -   Updated background dot pattern to use `var(--accent-color)` and `var(--text-primary)`.
    -   Updated Streak counter to use translucent Orange.
    -   Updated Logout button to `var(--hard-color)` (Orange).
-   **`FocusMode.jsx`**:
    -   Updated "Delete" button from Red to Translucent Orange + Accent Text.
-   **`CalendarModal.jsx`**:
    -   Updated "Close" button to Translucent Orange + Accent Text.
-   **`TaskCreator.jsx`**:
    -   Ensured text color visibility on selected difficulty buttons.
-   **`LongTermGoals.jsx`**:
    -   Updated "Add Goal" shadow.
    -   Updated "Completed" border and button colors to `var(--easy-color)` (Teal) and `var(--accent-color)` (Orange).
-   **`BrainDump.jsx`**:
    -   Updated "New Note" shadow.
    -   Updated "Pin" color to `var(--accent-color)`.

## Verification
-   The new color scheme should now be consistent across all major views (Focus, Manager, Goals, Brain Dump).
-   Colors match the User's exact request while maintaining the application's visual hierarchy.
