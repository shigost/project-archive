# Theme Color Update Guide

This document outlines the systematic approach to replace all hardcoded sage green colors in PrototypeApp.tsx with dynamic theme colors.

## Color Mapping Strategy

### Text Colors
- `text-[#E8F1ED]` → `style={{ color: theme.text }}`
- `text-[#8BAAA0]` → `style={{ color: theme.textMuted }}`
- `text-[#8BAAA0]/70` → `style={{ color: theme.textMuted, opacity: 0.7 }}`
- `text-[#B8D4C8]` → `style={{ color: theme.textMuted }}` (secondary text)

### Background Colors
- `bg-[#6B8E7F]` → `style={{ background: theme.primary }}`
- `bg-[#6B8E7F]/20` → `style={{ background: theme.primaryMuted }}`
- `bg-[#6B8E7F]/10` → `style={{ background: \`\${theme.primary}1a\` }}`
- `bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D]` → `style={{ background: \`linear-gradient(to bottom right, \${theme.primary}, \${theme.primaryDark})\` }}`

### Border Colors
- `border-[#6B8E7F]/20` → `style={{ borderColor: theme.border }}`
- `border-[#8BAAA0]/30` → `style={{ borderColor: theme.border }}`
- `border-[#8BAAA0]/50` → `style={{ borderColor: theme.textMuted, opacity: 0.5 }}`

### Ring Colors
- `ring-[#6B8E7F]` → `style={{ '--tw-ring-color': theme.primary }}`
- `ring-[#8BAAA0]/20` → `style={{ '--tw-ring-color': theme.border }}`
- `ring-[#8BAAA0]/40` → `style={{ '--tw-ring-color': theme.textMuted, opacity: 0.4 }}`

### Accent Colors (Actions, Likes, etc.)
- `text-[#D4A574]` → `style={{ color: theme.accent }}`
- `fill-[#D4A574]` → `style={{ fill: theme.accent }}`
- `from-[#D4A574] to-[#B8956F]` → `style={{ background: \`linear-gradient(to bottom right, \${theme.accent}, \${theme.accentDark || theme.accent})\` }}`

### Gradient Backgrounds
- `from-[#8BAAA0] to-[#6B8E7F]` → `style={{ background: \`linear-gradient(to bottom right, \${theme.primaryLight}, \${theme.primary})\` }}`

## Replacement Pattern Examples

### Before:
```tsx
<p className="text-[#E8F1ED] text-sm">{post.author}</p>
```

### After:
```tsx
<p className="text-sm" style={{ color: theme.text }}>{post.author}</p>
```

### Before:
```tsx
<Avatar className="ring-2 ring-[#8BAAA0]/20">
```

### After:
```tsx
<Avatar className="ring-2" style={{ '--tw-ring-color': theme.border } as React.CSSProperties}>
```

### Before:
```tsx
<button className="text-[#8BAAA0] hover:text-[#D4A574]">
```

### After:
```tsx
<button 
  className="hover:theme-text-accent transition-colors"
  style={{ color: theme.textMuted }}
>
```

## Automated Replacement Commands

Use these sed commands or manual find-and-replace in your editor:

```bash
# Text colors
sed -i 's/text-\[#E8F1ED\]/theme-text/g' components/PrototypeApp.tsx
sed -i 's/text-\[#8BAAA0\]/theme-text-muted/g' components/PrototypeApp.tsx  
sed -i 's/text-\[#B8D4C8\]/theme-text-secondary/g' components/PrototypeApp.tsx

# Background colors
sed -i 's/bg-\[#6B8E7F\]/theme-bg-primary/g' components/PrototypeApp.tsx

# Borders
sed -i 's/border-\[#6B8E7F\]\/20/theme-border-primary-20/g' components/PrototypeApp.tsx
```

## Manual Updates Required

Due to the complexity of gradient backgrounds and inline styles, some updates require manual intervention:

1. **Avatar Fallbacks**: Use `className="theme-avatar-fallback"`
2. **Online Indicators**: Use `className="theme-online-indicator"`
3. **Hover States**: Use CSS classes like `hover:theme-text-accent`
4. **Complex Gradients**: Use inline styles with template literals

## Progress Tracker

- [ ] Feed posts text colors
- [ ] Feed posts action buttons (Like, Comment, Share)
- [ ] Family members list
- [ ] Archive section
- [ ] Profile section
- [ ] Notifications
- [ ] Upload dialog
- [ ] Member profile dialog
- [ ] Calendar view
- [ ] Albums view
- [ ] Location sharing view
- [ ] Family tree view
- [ ] Family history view

##Status

Currently in progress - CSS theme classes have been added to globals.css for easier implementation.
