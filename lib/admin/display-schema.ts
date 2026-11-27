import {z} from "zod";
export const displaySettingsSchema=z.object({show_member_galleries:z.boolean(),show_upcoming_training:z.boolean(),revision:z.number().int().min(1)}).strict();
export const categorySchema=z.object({id:z.uuid().optional(),name:z.string().trim().min(1,"Completá el rubro.").max(100),sort_order:z.number().int().min(0).max(100000),active:z.boolean(),revision:z.number().int().min(1)}).strict();
export type MemberCategory=z.infer<typeof categorySchema>&{id:string;members:number};
