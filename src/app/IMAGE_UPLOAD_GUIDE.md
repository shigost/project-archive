# 📸 Guide: How to Replace All Photos with Real Gregg Family Images

All image URLs are now centralized in **`/data/familyData.ts`** - you only need to update URLs in ONE file!

---

## 🎯 Quick Overview

You have **3 categories** of images to update:
1. **18 Family Member Profile Photos** (headshots/portraits)
2. **9 Feed Scene Photos** (for the scrolling feed demo)
3. **5 Upload Demo Photos** (photos that cycle in the upload demonstration)
4. **13 Prototype App Feed Photos** (full interactive prototype feed)

**Total: ~36-40 unique photos needed**

---

## ✅ RECOMMENDED: Use Imgur (Fastest & Easiest)

### Why Imgur?
- ✅ **Batch upload** - Upload 50+ images at once
- ✅ **Free** - No account required (but recommended)
- ✅ **Direct image URLs** - Works perfectly for embedding
- ✅ **Reliable** - Images won't expire or break

### Steps:
1. **Go to Imgur.com** and create a free account (optional but recommended)
2. **Click "New Post"** → Select all your photos from Google Drive folder
3. **Upload all at once** (you can upload 50+ images in one go)
4. **For each image:**
   - Right-click the image → "Copy image address"
   - Or click the image → Click "..." → "Get share links" → Copy "Direct Link"
5. **Paste URLs** into `/data/familyData.ts` (see instructions below)

---

## 🔄 Alternative: Google Drive Direct Links

If you prefer to keep images in Google Drive:

### Steps:
1. **Make each photo publicly accessible:**
   - Right-click photo → "Share" → "Anyone with the link can view"
2. **Get the file ID** from the sharing link:
   - Original: `https://drive.google.com/file/d/1ABC123xyz/view?usp=sharing`
   - File ID: `1ABC123xyz`
3. **Convert to direct link format:**
   ```
   https://drive.google.com/uc?export=view&id=FILE_ID_HERE
   ```
   Example: `https://drive.google.com/uc?export=view&id=1ABC123xyz`

⚠️ **Warning:** Google Drive links can be slower and may have rate limits. Imgur is recommended.

---

## 📝 How to Update the Image URLs

### 1. Open `/data/familyData.ts`

### 2. Replace URLs in each section:

#### **Section 1: Family Member Profile Photos (18 people)**
```typescript
export const familyMemberPhotos = {
  sarahGregg: 'YOUR_NEW_IMAGE_URL_HERE',
  michaelGregg: 'YOUR_NEW_IMAGE_URL_HERE',
  emmaGregg: 'YOUR_NEW_IMAGE_URL_HERE',
  // ... etc
};
```

#### **Section 2: Feed Scene Photos (9 posts)**
```typescript
export const feedScenePhotos = {
  post1_bbq: 'YOUR_NEW_IMAGE_URL_HERE',
  post2_kayaking: 'YOUR_NEW_IMAGE_URL_HERE',
  // ... etc
};
```

#### **Section 3: Upload Demo Photos (5 photos)**
```typescript
export const uploadDemoPhotos = {
  birthday: 'YOUR_NEW_IMAGE_URL_HERE',
  brunch: 'YOUR_NEW_IMAGE_URL_HERE',
  // ... etc
};
```

#### **Section 4: Prototype App Feed Photos (13 posts)**
```typescript
export const prototypeAppFeedPhotos = {
  post1_bbq: 'YOUR_NEW_IMAGE_URL_HERE',
  post2_kayaking: 'YOUR_NEW_IMAGE_URL_HERE',
  // ... etc
};
```

---

## 🎨 Photo Recommendations

### Profile Photos (18 needed):
- Square or portrait orientation works best
- Clear face, good lighting
- Ideally 800x800px or larger
- Can be casual or professional

### Feed Photos (22 needed total):
- Landscape or square orientation
- Family activities, meals, outings, celebrations
- Minimum 1080x1080px recommended
- Should match the captions in the data file (or update captions too!)

---

## 🚀 After Updating

1. **Save** `/data/familyData.ts`
2. **Refresh** your browser
3. **All photos** throughout the app will automatically update!

---

## 💡 Tips

- **Keep original file names organized** - number them or name them by person/activity
- **Test a few URLs first** before doing all of them
- **Check image quality** - Make sure photos are high enough resolution (at least 1080px wide)
- **You can mix and match** - Use some photos multiple times if needed

---

## ❓ Troubleshooting

**Images not showing?**
- Make sure the URL ends with an image extension (.jpg, .png, etc.) or is a direct image link
- Test the URL in a new browser tab - it should show ONLY the image, not a webpage
- Check that Google Drive images are set to "Anyone with the link can view"

**Images loading slowly?**
- This usually means Google Drive rate limiting - switch to Imgur
- Make sure images aren't too large (< 2MB each is ideal)

**Need to update captions?**
- The captions are in `/components/FeedScene.tsx` and `/components/PrototypeApp.tsx`
- Look for the `feedPosts` array in each file

---

## 📞 Need Help?

If you run into issues, the key file to check is:
- **`/data/familyData.ts`** - All image URLs are here

All photos are now imported from this single file, making updates much easier!
