// Never actually shown — the "Add" tab's tabPress listener (see MainTabs.js)
// always calls preventDefault() and opens a quick-create menu instead of
// navigating here. createBottomTabNavigator still requires every tab to
// have a component, so this exists purely to satisfy that.
export default function QuickAddPlaceholder() {
  return null;
}
