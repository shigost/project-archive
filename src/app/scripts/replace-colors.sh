#!/bin/bash

# This script replaces hardcoded sage green colors with theme CSS classes in PrototypeApp.tsx
# Run this from the project root directory

FILE="components/PrototypeApp.tsx"

# Text colors - main text
sed -i.bak 's/className="\([^"]*\)text-\[#E8F1ED\]\([^"]*\)"/className="\1theme-text\2"/g' $FILE

# Text colors - muted text
sed -i.bak 's/className="\([^"]*\)text-\[#8BAAA0\]\([^"]*\)"/className="\1theme-text-muted\2"/g' $FILE

# Text colors - secondary text
sed -i.bak 's/className="\([^"]*\)text-\[#B8D4C8\]\([^"]*\)"/className="\1theme-text-secondary\2"/g' $FILE

# Background colors
sed -i.bak 's/className="\([^"]*\)bg-\[#6B8E7F\]\([^"]*\)"/className="\1theme-bg-primary\2"/g' $FILE

# Border colors - primary 20%
sed -i.bak 's/className="\([^"]*\)border-\[#6B8E7F\]\/20\([^"]*\)"/className="\1theme-border-primary-20\2"/g' $FILE

# Border colors - text-muted 50%
sed -i.bak 's/className="\([^"]*\)border-\[#8BAAA0\]\/50\([^"]*\)"/className="\1theme-border-textmuted-50\2"/g' $FILE

# Hover states - accent
sed -i.bak 's/hover:text-\[#D4A574\]/hover:theme-text-accent/g' $FILE

# Hover states - border
sed -i.bak 's/hover:border-\[#8BAAA0\]\/50/hover:theme-border-textmuted/g' $FILE

# Ring colors
sed -i.bak 's/ring-\[#6B8E7F\]/theme-ring-primary/g' $FILE
sed -i.bak 's/ring-\[#8BAAA0\]\/20/theme-ring-textmuted-20/g' $FILE

echo "Color replacement complete! Backup saved as ${FILE}.bak"
echo "Please review the changes and test the application."
echo "If everything looks good, you can delete the backup file."
