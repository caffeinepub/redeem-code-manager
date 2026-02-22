import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface RedeemCode {
    redeemedAt?: bigint;
    redeemedBy?: Principal;
    code: string;
    isUsed: boolean;
}
export interface UserProfile {
    displayName?: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addRedeemCode(code: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteRedeemCode(code: string): Promise<void>;
    getAllRedeemCodes(): Promise<Array<RedeemCode>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserRedemptionHistory(): Promise<Array<RedeemCode>>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    redeemCode(code: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateRedeemCode(codeDetails: RedeemCode): Promise<void>;
}
