// ==========================================
// FAMILY DATA - DEMO DATA FOR PROJECT ARCHIVE
// ==========================================
// Generic family data for white-label demonstration
// All photos are stock images from Unsplash

// ----- TYPE DEFINITIONS -----
export interface MonthlyEvent {
  month: string;
  title: string;
  date?: string;
  location?: string;
  people?: string[];
  photos?: { url: string; caption: string }[];
  audio?: { url: string; title: string };
  story?: string;
}

export interface FamilyHistoryEvent {
  id: number;
  year: string;
  title: string;
  description: string;
  location?: string;
  people?: string[];
  photos?: { url: string; caption: string }[];
  audio?: { url: string; title: string };
  details: string;
  monthlyEvents?: MonthlyEvent[];
}

// ----- FAMILY MEMBER PROFILE PHOTOS -----
// Demo Family Members - 21 total across 4 generations

// GENERATION 1 - Great-grandparents
export const familyMemberPhotos = {
  greatGrandmotherA: 'https://images.unsplash.com/photo-1758686254563-5c5ab338c8b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGRlcmx5JTIwd29tYW4lMjBzbWlsaW5nJTIwcG9ydHJhaXR8ZW58MXx8fHwxNzY4MTgzODk3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  greatGrandfatherA: 'https://images.unsplash.com/photo-1761156300895-7c1fcaeaa28b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGRlcmx5JTIwbWFuJTIwcG9ydHJhaXQlMjBvdXRkb29yfGVufDF8fHx8MTc2ODI1OTcwOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  
  // GENERATION 2 - Grandparents
  grandfatherB: 'https://images.unsplash.com/photo-1744486347520-bd4bb0b6ac53?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmFuZGZhdGhlciUyMHBvcnRyYWl0JTIwaGFwcHl8ZW58MXx8fHwxNzY4MjU5NzA5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  grandmotherB: 'https://images.unsplash.com/photo-1758686254563-5c5ab338c8b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmFuZG1vdGhlciUyMHBvcnRyYWl0JTIwY2hlZXJmdWx8ZW58MXx8fHwxNzY4MjU5NzEwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  
  // GENERATION 3 - Parents + Spouses (8 people)
  parentA: 'https://images.unsplash.com/photo-1764084051438-369ad6a09334?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWRkbGUlMjBhZ2VkJTIwbWFuJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc2ODI1OTcxMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentB: 'https://images.unsplash.com/photo-1758600433009-aea50527c937?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWRkbGUlMjBhZ2VkJTIwd29tYW4lMjBzbWlsaW5nfGVufDF8fHx8MTc2ODI1NzY5MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentC: 'https://images.unsplash.com/photo-1758686254563-5c5ab338c8b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYXR1cmUlMjB3b21hbiUyMHNtaWxpbmclMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjkxMjY3NTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentD: 'https://images.unsplash.com/photo-1758600432307-2f5ea934be75?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYXR1cmUlMjBtYW4lMjBjYXN1YWwlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjgyNTk3MTF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentE: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZHVsdCUyMG1hbiUyMGhlYWRzaG90JTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc2ODI1OTcxMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentF: 'https://images.unsplash.com/photo-1762522921456-cdfe882d36c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZHVsdCUyMHdvbWFuJTIwcHJvZmVzc2lvbmFsJTIwcG9ydHJhaXR8ZW58MXx8fHwxNzY4MjU5NzEyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentG: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHByb2Zlc3Npb25hbCUyMG1hbiUyMGhlYWRzaG90fGVufDF8fHx8MTc2ODE1NDAzM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  parentH: 'https://images.unsplash.com/photo-1745248826162-cce45b87fe18?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21hbiUyMGluJTIwaGVyJTIwdGhpcnRpZXN8ZW58MXx8fHwxNzY4MjU5NzEzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  
  // GENERATION 4 - Adult Children (9 people)
  childA: 'https://images.unsplash.com/photo-1628619487925-e9b8fc4c6b08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMG1hbiUyMHNtaWxpbmclMjBoZWFkc2hvdHxlbnwxfHx8fDE3NjgyNTk3MTN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childB: 'https://images.unsplash.com/photo-1704054006064-2c5b922e7a1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHdvbWFuJTIwcG9ydHJhaXQlMjBoYXBweXxlbnwxfHx8fDE3NjgyNTk3MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childC: 'https://images.unsplash.com/photo-1610316526263-b811be6cd6d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW4lMjBjYXN1YWwlMjBwb3J0cmFpdCUyMHR3ZW50aWVzfGVufDF8fHx8MTc2ODI1OTcxNHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childD: 'https://images.unsplash.com/photo-1620912096563-4c7ff17b0474?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGFkdWx0JTIwbWFsZSUyMHBvcnRyYWl0fGVufDF8fHx8MTc2ODI1OTcxNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childE: 'https://images.unsplash.com/photo-1606841216827-d1217fa5fe27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMGFkdWx0JTIwZmVtYWxlJTIwc21pbGluZ3xlbnwxfHx8fDE3NjgyNTk3MTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childF: 'https://images.unsplash.com/photo-1759476531403-b1f88092f992?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21hbiUyMHBvcnRyYWl0JTIwdHdlbnRpZXMlMjBvdXRkb29yfGVufDF8fHx8MTc2ODI1OTcxNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childG: 'https://images.unsplash.com/photo-1758598305593-7c12d15687be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWxsZW5uaWFsJTIwbWFuJTIwcG9ydHJhaXQlMjBjYXN1YWx8ZW58MXx8fHwxNzY4MjU5NzE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childH: 'https://images.unsplash.com/photo-1625640906162-61e8b959984b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWxsZW5uaWFsJTIwd29tYW4lMjBwb3J0cmFpdCUyMGNoZWVyZnVsfGVufDF8fHx8MTc2ODI1OTcxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  childI: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHByb2Zlc3Npb25hbCUyMG1hbiUyMGhlYWRzaG90fGVufDF8fHx8MTc2ODE1NDAzM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
};

// ----- FEED POST PHOTOS (FeedScene.tsx - 9 posts) -----
export const feedScenePhotos = {
  post1_sunsetFamily: 'https://images.unsplash.com/photo-1706025233736-4f9bbc53306c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBncm91cCUyMGhhcHB5JTIwY2xvc2V1cHxlbnwxfHx8fDE3NjkxMjY3NTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post2_familyDinner: 'https://images.unsplash.com/photo-1749522025490-aee529bbf594?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwY2VsZWJyYXRpb24lMjBwZW9wbGV8ZW58MXx8fHwxNzY5MDI3Nzk3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post3_kayaks: 'https://images.unsplash.com/photo-1758274533672-a834bebe2e0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmllbmRzJTIwb3V0ZG9vciUyMGFjdGl2aXR5fGVufDF8fHx8MTc2OTA3ODQ5MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post4_floating: 'https://images.unsplash.com/photo-1552249352-02a0817a2d95?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjB2YWNhdGlvbiUyMGJlYWNofGVufDF8fHx8MTc2OTA2MTg1Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post5_swimming: 'https://images.unsplash.com/photo-1763651963540-8e5e52ebb4d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91cCUyMGNlbGVicmF0aW9uJTIwc21pbGluZ3xlbnwxfHx8fDE3NjkxMjY3NTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post6_guitar: 'https://images.unsplash.com/photo-1761933807117-1c16a5b4fd2e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBnYXRoZXJpbmclMjBpbmRvb3J8ZW58MXx8fHwxNzY5MTI2NzU3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post7_dockFeet: 'https://images.unsplash.com/photo-1624448445915-97154f5e688c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBwb3J0cmFpdCUyMGhhcHB5fGVufDF8fHx8MTc2OTA4MjQzMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post8_crafts: 'https://images.unsplash.com/photo-1607749111659-e1c8e05f5f24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91cCUyMGZyaWVuZHMlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjkwODAxMjJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post9_dockCousins: 'https://images.unsplash.com/photo-1612735579580-a0dcddd2cf15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZW9wbGUlMjBoaWtpbmclMjBncm91cHxlbnwxfHx8fDE3NjkxMjY3NTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post10_cousinsHiking: 'https://images.unsplash.com/photo-1612735579580-a0dcddd2cf15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZW9wbGUlMjBoaWtpbmclMjBncm91cHxlbnwxfHx8fDE3NjkxMjY3NTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post11_greggs1979: 'https://images.unsplash.com/photo-1766973306186-b2bac99a258e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdWx0aWdlbmVyYXRpb25hbCUyMGZhbWlseSUyMHNtaWxpbmd8ZW58MXx8fHwxNzY5MTI2NDU5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post12_maryJaneCar: 'https://images.unsplash.com/photo-1764054335193-ef28c0ab2260?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBnYXRoZXJpbmclMjBjbG9zZXVwfGVufDF8fHx8MTc2OTEyNjQ2MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
};

// ----- UPLOAD DEMO PHOTOS (5 photos that cycle in upload demo) -----
export const uploadDemoPhotos = {
  familyDinner: 'https://images.unsplash.com/photo-1578496780896-7081cc23c111?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBkaW5uZXIlMjB0YWJsZXxlbnwxfHx8fDE3NjgxNjE5MzV8MA&ixlib=rb-4.1.0&q=80&w=1080',
  sunsetMoment: 'https://images.unsplash.com/photo-1641849460719-b36172b45b35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBzdW5zZXQlMjBiZWFjaHxlbnwxfHx8fDE3NjgyNTc2OTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
  grandpaPortrait: 'https://images.unsplash.com/photo-1766974888556-ac6b16da72f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmFuZHBhcmVudHMlMjBncmFuZGNoaWxkcmVuJTIwc21pbGluZ3xlbnwxfHx8fDE3NjkxMjk3Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  familyPicnic: 'https://images.unsplash.com/photo-1528163353686-48373b77425f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBvdXRkb29yJTIwcGljbmljfGVufDF8fHx8MTc2ODI1NzY5NHww&ixlib=rb-4.1.0&q=80&w=1080',
  celebration: 'https://images.unsplash.com/photo-1747079635073-a74dc8015908?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBjZWxlYnJhdGlvbiUyMGhhcHB5fGVufDF8fHx8MTc2OTEyOTczN3ww&ixlib=rb-4.1.0&q=80&w=1080',
};

// ----- PROTOTYPE APP FEED PHOTOS (13 posts in the full prototype) -----
export const prototypeAppFeedPhotos = {
  post1_sunsetFamily: 'https://images.unsplash.com/photo-1765615191579-4fefb01aa466?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsYXJnZSUyMGNhdWNhc2lhbiUyMGZhbWlseSUyMGdhdGhlcmluZ3xlbnwxfHx8fDE3NjkyMTQ1NjZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post2_familyDinner: 'https://images.unsplash.com/photo-1578496780896-7081cc23c111?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBkaW5uZXIlMjB0YWJsZXxlbnwxfHx8fDE3NjgxNjE5MzV8MA&ixlib=rb-4.1.0&q=80&w=1080',
  post3_kayaks: 'https://images.unsplash.com/photo-1766832945539-dca69ec08eb2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBrYXlha2luZyUyMGxha2V8ZW58MXx8fHwxNzY4MjU3Njk0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  post4_floating: 'https://images.unsplash.com/photo-1591890307538-5fb5dc7f0542?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBsYWtlJTIwdmFjYXRpb258ZW58MXx8fHwxNzY4MjU3NzAxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  post5_swimming: 'https://images.unsplash.com/photo-1721222206346-5ec5d31bb58e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBzd2ltbWluZyUyMHBvb2x8ZW58MXx8fHwxNzY4MjE4NTgxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  post6_weddingCelebration: 'https://images.unsplash.com/photo-1758810409666-b091b8682bc1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBjZWxlYnJhdGlvbiUyMHBhcnR5fGVufDF8fHx8MTc2ODIzOTEzMXww&ixlib=rb-4.1.0&q=80&w=1080',
  post6b_colonialFair: 'https://images.unsplash.com/photo-1767128312636-de243003b0fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaXN0b3JpY2FsJTIwcmVlbmFjdG1lbnQlMjBmYWlyJTIwbWFufGVufDF8fHx8MTc2OTIxNTM1MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  post7_dockFeet: 'https://images.unsplash.com/photo-1462551347805-ad20b887e9e6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBiZWFjaCUyMGZ1bnxlbnwxfHx8fDE3NjgyNTc2OTV8MA&ixlib=rb-4.1.0&q=80&w=1080',
  post8_crafts: 'https://images.unsplash.com/photo-1764666430034-ac2268af0b4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBjcmFmdHMlMjBhY3Rpdml0eXxlbnwxfHx8fDE3NjgyNTc3MDJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
  post9_dockCousins: 'https://images.unsplash.com/photo-1609479425550-c90c41b91f0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBuYXR1cmUlMjB3YWxrfGVufDF8fHx8MTc2ODE1NjI5Mnww&ixlib=rb-4.1.0&q=80&w=1080',
  post10_indoorFun: 'https://images.unsplash.com/photo-1577896849786-738ed6c78bd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBwbGF5aW5nJTIwZ2FtZXN8ZW58MXx8fHwxNzY4MjU3Njk2fDA&ixlib=rb-4.1.0&q=80&w=1080',
  post11_goldenHour: 'https://images.unsplash.com/photo-1758874960466-fb0a3e0007bc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBjb29raW5nJTIwdG9nZXRoZXJ8ZW58MXx8fHwxNzY4MTg0NTcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
  post12_lakePortrait: 'https://images.unsplash.com/photo-1624448445915-97154f5e688c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGZhbWlseSUyMHBvcnRyYWl0fGVufDF8fHx8MTc2ODIxNDM3Mnww&ixlib=rb-4.1.0&q=80&w=1080',
  post13_goldenGate: 'https://images.unsplash.com/photo-1612297561428-6ca218aec064?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBvdXRkb29yJTIwYWN0aXZpdHl8ZW58MXx8fHwxNzY4MjQ0NTU5fDA&ixlib=rb-4.1.0&q=80&w=1080',
};

// ----- ABOUT SCENE PHOTOS (3 intro images) -----
export const aboutScenePhotos = {
  image1_problem: 'https://images.unsplash.com/photo-1758530273449-71ee84763100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdW1tZXIlMjBnYXRoZXJpbmclMjBwb29sc2lkZSUyMGVsZWdhbnR8ZW58MXx8fHwxNzY5MTQ0NDE1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  image1b_realMoments: 'https://images.unsplash.com/photo-1765795023687-7b2ebc93bae1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGlsZHJlbiUyMGxhdWdoaW5nJTIwc3VtbWVyJTIwd2F0ZXJ8ZW58MXx8fHwxNzY5MjA1ODcxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  image2_solution: 'https://images.unsplash.com/photo-1767274101063-a735a6849afc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZlcnNlJTIwY29tbXVuaXR5JTIwZ2F0aGVyaW5nJTIwY2VsZWJyYXRpb258ZW58MXx8fHwxNzY5MTM4MDAxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  image3_whyNow: 'https://images.unsplash.com/photo-1766310549540-2de9da114f2b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZW9wbGUlMjBkb2N1bWVudGluZyUyMG1lbW9yaWVzfGVufDF8fHx8MTc2OTEzODAwMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
};

// ----- DEMO USER'S PROFILE GALLERY (6 recent memories) -----
export const demoProfileGallery = [
  'https://images.unsplash.com/photo-1624448445915-97154f5e688c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBwb3J0cmFpdCUyMGhhcHB5fGVufDF8fHx8MTc2OTA4MjQzMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'https://images.unsplash.com/photo-1607749111659-e1c8e05f5f24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91cCUyMGZyaWVuZHMlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjkwODAxMjJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'https://images.unsplash.com/photo-1555817129-2fa6b81bd8e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZW9wbGUlMjBsYXVnaGluZyUyMHRvZ2V0aGVyfGVufDF8fHx8MTc2OTEyNjQ2MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'https://images.unsplash.com/photo-1574056149931-286a35a008ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZW9wbGUlMjB0b2dldGhlciUyMGhhcHB5fGVufDF8fHx8MTc2OTEyNjQ4N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'https://images.unsplash.com/photo-1765248150423-572723700ccc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBjZWxlYnJhdGlvbiUyMHBvcnRyYWl0fGVufDF8fHx8MTc2OTEyNjQ4N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'https://images.unsplash.com/photo-1642775073532-65020022b8d0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmllbmRzJTIwZ3JvdXAlMjBzbWlsaW5nfGVufDF8fHx8MTc2OTEyNjQ4N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
];

// ----- BACKUP/EXTRA PHOTOS -----
// Use these to swap in if you want to replace any of the above
export const extraPhotos = {
  extra1: 'https://images.unsplash.com/photo-1755003842792-9d2b7ad08862?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBwYXJrJTIwcGljbmljfGVufDF8fHx8MTc2ODI1NzcwNHww&ixlib=rb-4.1.0&q=80&w=1080',
  extra2: 'https://images.unsplash.com/photo-1760259902170-c49ae01c60c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjB3YXRlciUyMHNwb3J0c3xlbnwxfHx8fDE3NjgyNTc3MDF8MA&ixlib=rb-4.1.0&q=80&w=1080',
  extra3: 'https://images.unsplash.com/photo-1581342997451-0215a38cf1cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBncm91cCUyMHBob3RvfGVufDF8fHx8MTc2ODI0NDA2MHww&ixlib=rb-4.1.0&q=80&w=1080',
  extra4: 'https://images.unsplash.com/photo-1624448445915-97154f5e688c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGZhbWlseSUyMHBvcnRyYWl0fGVufDF8fHx8MTc2ODIxNDM3Mnww&ixlib=rb-4.1.0&q=80&w=1080',
  extra5: 'https://images.unsplash.com/photo-1612297561428-6ca218aec064?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBvdXRkb29yJTIwYWN0aXZpdHl8ZW58MXx8fHwxNzY4MjQ0NTU5fDA&ixlib=rb-4.1.0&q=80&w=1080',
};

// ----- FAMILY HISTORY TIMELINE EVENTS -----
export const familyHistoryEvents: FamilyHistoryEvent[] = [
  {
    id: 1,
    year: '2025',
    title: 'Summer Lake Getaway',
    description: 'Family gathering at the lake',
    location: 'Lake Retreat',
    people: ['Family Members'],
    photos: [
      { url: 'https://images.unsplash.com/photo-1641849460719-b36172b45b35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBzdW5zZXQlMjBiZWFjaHxlbnwxfHx8fDE3NjgyNTc2OTN8MA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Beautiful sunset with the whole family' },
      { url: 'https://images.unsplash.com/photo-1766832945539-dca69ec08eb2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBrYXlha2luZyUyMGxha2V8ZW58MXx8fHwxNzY4MjU3Njk0fDA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Ready for kayaking adventures' },
    ],
    details: `A wonderful summer gathering at our favorite lake retreat. The tradition continues strong with great memories being made.
    
This location has been a cornerstone of family traditions, hosting countless gatherings, reunions, and milestone celebrations across multiple generations.`,
    monthlyEvents: [
      {
        month: 'July',
        title: 'Fourth of July Weekend',
        date: 'July 4-6, 2025',
        location: 'Lake Retreat',
        people: ['Family Members'],
        photos: [
          { url: 'https://images.unsplash.com/photo-1641849460719-b36172b45b35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBzdW5zZXQlMjBiZWFjaHxlbnwxfHx8fDE3NjgyNTc2OTN8MA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Sunset on Independence Day' },
          { url: 'https://images.unsplash.com/photo-1578496780896-7081cc23c111?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBkaW5uZXIlMjB0YWJsZXxlbnwxfHx8fDE3NjgxNjE5MzV8MA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Family dinner celebration' },
        ],
        story: `The annual Fourth of July celebration brought together multiple generations. We started with outdoor activities and water sports throughout the day.

As evening approached, we gathered for our traditional potluck dinner. The meal was filled with stories and laughter as family members shared memories of past celebrations.

The day concluded with a beautiful view, a spectacular reminder of why this tradition has endured for so many years.`
      },
      {
        month: 'August',
        title: 'Kayaking Adventures',
        date: 'August 15-17, 2025',
        location: 'Lake Retreat',
        people: ['Family Members'],
        photos: [
          { url: 'https://images.unsplash.com/photo-1766832945539-dca69ec08eb2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBrYXlha2luZyUyMGxha2V8ZW58MXx8fHwxNzY4MjU3Njk0fDA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Ready for the adventure' },
          { url: 'https://images.unsplash.com/photo-1591890307538-5fb5dc7f0542?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBsYWtlJTIwdmFjYXRpb258ZW58MXx8fHwxNzY4MjU3NzAxfDA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Floating peacefully' },
        ],
        story: `The younger generation organized a weekend kayaking expedition, exploring the waterways around the lake. Family members led the group, sharing knowledge of the local ecosystem and pointing out wildlife along the route.

We discovered beautiful hidden areas, with water lilies and natural beauty creating a magical atmosphere. Many photos were captured that will be treasured for years to come.

The expedition concluded with a sunset paddle, the kayaks gliding silently across the mirror-smooth lake as the sky turned brilliant shades of orange and pink. It was a moment of perfect peace and connection with nature.`
      },
      {
        month: 'August',
        title: 'Final Weekend at the Lake',
        date: 'August 28-31, 2025',
        location: 'Lake Retreat',
        people: ['Family Members'],
        photos: [
          { url: 'https://images.unsplash.com/photo-1462551347805-ad20b887e9e6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBiZWFjaCUyMGZ1bnxlbnwxfHx8fDE3NjgyNTc2OTV8MA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Relaxing by the water' },
          { url: 'https://images.unsplash.com/photo-1721222206346-5ec5d31bb58e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBzd2ltbWluZyUyMHBvb2x8ZW58MXx8fHwxNzY4MjE4NTgxfDA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Last swim of the summer' },
        ],
        story: `The final weekend of summer has become a special tradition. The family arrived to help close up for the season, but not before one last celebration of the summer that had been.

The weekend was filled with favorite activities: early morning relaxation, afternoon swimming, and evening gatherings. The children were tasked with collecting natural items to create nature collages, continuing a beloved craft tradition.

Sunday morning brought the annual end-of-season breakfast. As we packed up and prepared to leave, there was the usual mix of sadness at summer's end and gratitude for the memories created. Plans were already being made for next year's reunion.`
      }
    ]
  },
  {
    id: 2,
    year: '2024',
    title: 'Annual Family Reunion',
    description: 'Multi-generational family gathering',
    location: 'Family Home',
    people: ['All Family Members'],
    photos: [
      { url: 'https://images.unsplash.com/photo-1581342997451-0215a38cf1cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBncm91cCUyMHBob3RvfGVufDF8fHx8MTc2ODI0NDA2MHww&ixlib=rb-4.1.0&q=80&w=1080', caption: 'The whole family together' },
      { url: 'https://images.unsplash.com/photo-1578496780896-7081cc23c111?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBkaW5uZXIlMjB0YWJsZXxlbnwxfHx8fDE3NjgxNjE5MzV8MA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Sharing a meal together' },
    ],
    details: `The 2024 family reunion brought everyone together for a memorable weekend. We shared stories, played games, and enjoyed quality time as a multi-generational family.
    
The reunion has become an important annual tradition, bringing together family members from near and far to reconnect and create new memories.`,
    audio: {
        title: "Family Toast 2024 🥂",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    }
  },
  {
    id: 3,
    year: '2023',
    title: 'Outdoor Adventures',
    description: 'Family hiking and nature activities',
    location: 'National Park',
    people: ['Adventure Seekers'],
    photos: [
      { url: 'https://images.unsplash.com/photo-1661859470750-92fe4dccb97e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBoaWtpbmclMjB0b2dldGhlcnxlbnwxfHx8fDE3NjgyNTc2OTV8MA&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Hiking together' },
      { url: 'https://images.unsplash.com/photo-1609479425550-c90c41b91f0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYW1pbHklMjBuYXR1cmUlMjB3YWxrfGVufDF8fHx8MTc2ODE1NjI5Mnww&ixlib=rb-4.1.0&q=80&w=1080', caption: 'Exploring nature' },
    ],
    details: `A year focused on outdoor adventures and connecting with nature. Family members explored national parks, went on hikes, and discovered the beauty of the natural world together.

These adventures strengthened family bonds and created lasting memories in some of the most beautiful landscapes.`,
  },
];