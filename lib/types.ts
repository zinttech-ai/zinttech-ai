export type Rating = "like" | "dislike";

export const MAX_AGENTS = 3;
export const MAX_API_KEYS = 2;
export const MAX_PROJECTS = 5;
export const MONTHLY_WIDGET_MESSAGES = 500;

export type Msg = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  rating?: Rating;
};

export type Profile = {
  display_name: string;
  avatar_url: string;
  about_you: string;
  response_style: string;
  custom_instructions: string;
  organization_name: string;
  organization_website: string;
};

export const emptyProfile: Profile = {
  display_name: "",
  avatar_url: "",
  about_you: "",
  response_style: "balanced",
  custom_instructions: "",
  organization_name: "",
  organization_website: "",
};

export type Agent = {
  id: string;
  name: string;
  description: string;
  instructions: string;
  knowledge: string;
    visibility: "public" | "private";
  assistant_name?: string;
  business_name?: string;
  greeting?: string;
  creator_name?: string;
  organization_name?: string;
  organization_website?: string;
  external?: boolean;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  instructions: string;
  knowledge: string;
};