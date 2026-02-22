import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    displayName : ?Text;
  };

  // Redeem Code Type
  public type RedeemCode = {
    code : Text;
    isUsed : Bool;
    redeemedBy : ?Principal;
    redeemedAt : ?Int;
  };

  // Storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let redeemCodes = Map.empty<Text, RedeemCode>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Check if caller is admin
  public query ({ caller }) func isAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // Admin Functions - Redeem Code Management
  public shared ({ caller }) func addRedeemCode(code : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add redeem codes");
    };
    if (redeemCodes.containsKey(code)) {
      Runtime.trap("Code already exists");
    };
    let newCode : RedeemCode = {
      code;
      isUsed = false;
      redeemedBy = null;
      redeemedAt = null;
    };
    redeemCodes.add(code, newCode);
  };

  public query ({ caller }) func getAllRedeemCodes() : async [RedeemCode] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all redeem codes");
    };
    redeemCodes.values().toArray();
  };

  public shared ({ caller }) func updateRedeemCode(codeDetails : RedeemCode) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update redeem codes");
    };
    switch (redeemCodes.get(codeDetails.code)) {
      case (null) { Runtime.trap("Code does not exist") };
      case (?_) { redeemCodes.add(codeDetails.code, codeDetails) };
    };
  };

  public shared ({ caller }) func deleteRedeemCode(code : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete redeem codes");
    };
    switch (redeemCodes.get(code)) {
      case (null) { Runtime.trap("Code does not exist") };
      case (?_) { redeemCodes.remove(code) };
    };
  };

  // User Functions
  public shared ({ caller }) func redeemCode(code : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can redeem codes");
    };
    
    switch (redeemCodes.get(code)) {
      case (null) { Runtime.trap("Code does not exist") };
      case (?codeDetails) {
        if (codeDetails.isUsed) {
          Runtime.trap("Code has already been used");
        };
        let updatedCode : RedeemCode = {
          code = codeDetails.code;
          isUsed = true;
          redeemedBy = ?caller;
          redeemedAt = ?Time.now();
        };
        redeemCodes.add(code, updatedCode);
      };
    };
  };

  public query ({ caller }) func getUserRedemptionHistory() : async [RedeemCode] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view redemption history");
    };
    
    redeemCodes.values().toArray().filter(func(code : RedeemCode) : Bool {
      switch (code.redeemedBy) {
        case (?redeemer) { redeemer == caller };
        case (null) { false };
      };
    });
  };
};
