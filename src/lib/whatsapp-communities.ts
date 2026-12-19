export const KANELIJO_WHATSAPP_NUMBER = "919179960232";

export interface CommunityGroup {
  id: string;
  name: string;
  category: "Students" | "Rooms" | "Properties" | "Owners";
  focus: string;
  /** Official WhatsApp group invite link (https://chat.whatsapp.com/...). */
  inviteUrl?: string;
}

export interface CommunityRegion {
  id: string;
  name: string;
  areaLabel: string;
  description: string;
  areasCovered: string[];
  groups: CommunityGroup[];
}

export interface CityCommunitySection {
  id: "sehore" | "bhopal";
  city: string;
  communityCountLabel: string;
  structureType: "single" | "multi";
  description: string;
  regions: CommunityRegion[];
}

export const WHATSAPP_COMMUNITIES: CityCommunitySection[] = [
  {
    id: "sehore",
    city: "Sehore",
    communityCountLabel: "1 Community",
    structureType: "single",
    description:
      "Because Sehore is compact, all student, room, property, and owner groups live inside one unified Kanelijo Sehore Community.",
    regions: [
      {
        id: "sehore-main",
        name: "Kanelijo Sehore Community",
        areaLabel: "All Sehore",
        description:
          "Pick the group that matches what you need — rooms, properties, student updates, or owner listings.",
        areasCovered: ["Englishpura", "Chanakyapuri", "Avadhpuri", "Ganga Ashram"],
        groups: [
          {
            id: "sehore-owners",
            name: "Kanelijo For Owners",
            category: "Owners",
            focus: "For property and room owners listing spaces directly in Sehore.",
            inviteUrl: "https://chat.whatsapp.com/He1sypyZDSM7e1DZumTYS1",
          },
          {
            id: "sehore-properties",
            name: "Properties In Sehore",
            category: "Properties",
            focus: "Homes, plots, flats, and rentals directly from owners in Sehore.",
            inviteUrl: "https://chat.whatsapp.com/EbiiJ96L04lKea5wIE18zZ",
          },
          {
            id: "sehore-students",
            name: "Students Hub",
            category: "Students",
            focus: "Libraries, coaching updates, study essentials, and student community.",
            inviteUrl: "https://chat.whatsapp.com/BQQeLsXMgSO8KBEbphEykN",
          },
          {
            id: "sehore-rooms",
            name: "Rooms Available",
            category: "Rooms",
            focus: "Verified rooms, PGs, and hostels available across Sehore.",
            inviteUrl: "https://chat.whatsapp.com/Je8j3SORE6i2vgadUy3sbS",
          },
        ],
      },
    ],
  },
  {
    id: "bhopal",
    city: "Bhopal",
    communityCountLabel: "Area-wise Communities",
    structureType: "multi",
    description:
      "Bhopal is organized into separate region-based communities so every group stays relevant to your locality.",
    regions: [
      {
        id: "bhopal-saket-nagar-bu",
        name: "Kanelijo For (BU) Saket Nagar Region",
        areaLabel: "Saket Nagar · BU",
        description:
          "Serving Barkatullah University (BU), Saket Nagar, and nearby student and residential areas.",
        areasCovered: ["Saket Nagar", "Barkatullah University (BU)", "Nearby Hostels & Colonies"],
        groups: [
          {
            id: "bhopal-bu-students",
            name: "Kanelijo for Students",
            category: "Students",
            focus: "Student updates, study libraries, and local help near BU & Saket Nagar.",
            inviteUrl: "https://chat.whatsapp.com/LuB2vDEj1xb6KP9kL81lKY?s=sh&p=a&iam=2",
          },
          {
            id: "bhopal-bu-owners",
            name: "Kanelijo for Owners",
            category: "Owners",
            focus: "For owners listing rooms, PGs, and properties around Saket Nagar & BU.",
            inviteUrl: "https://chat.whatsapp.com/JcfZOTNqaKmJ0VVe92pUDc?s=sh&p=a&iam=2",
          },
          {
            id: "bhopal-bu-properties",
            name: "Properties in Bhopal",
            category: "Properties",
            focus: "Flats, homes, plots, and rental properties across the region and Bhopal.",
            inviteUrl: "https://chat.whatsapp.com/Ea1m6xMeevKGpbT8GNqFeO?s=sh&p=a&iam=2",
          },
          {
            id: "bhopal-bu-rooms",
            name: "Rooms Available",
            category: "Rooms",
            focus: "Verified rooms, PGs, and shared flats near BU and Saket Nagar.",
            inviteUrl: "https://chat.whatsapp.com/CF9ENQIydckA01aCoVMirO?s=sh&p=a&iam=2",
          },
        ],
      },
    ],
  },
];

export const COMMUNITY_GUIDELINES = [
  "Join only the city, region, and groups relevant to you to keep alerts focused.",
  "Share genuine room, property, or student updates with clear rent and locality details.",
  "No spam, unrelated forwards, or unauthorized brokerage pitches.",
];

export function getCommunityJoinLink(
  city: string,
  groupName?: string,
  directInviteUrl?: string
): { href: string; isDirectInvite: boolean } {
  if (directInviteUrl && directInviteUrl.trim().startsWith("https://chat.whatsapp.com/")) {
    return { href: directInviteUrl.trim(), isDirectInvite: true };
  }

  const target = groupName ? `${city} — ${groupName}` : `${city} WhatsApp Community`;
  const message = encodeURIComponent(
    `Hi Kanelijo! Please share the WhatsApp invite link for the ${target}.`
  );

  return {
    href: `https://wa.me/${KANELIJO_WHATSAPP_NUMBER}?text=${message}`,
    isDirectInvite: false,
  };
}
