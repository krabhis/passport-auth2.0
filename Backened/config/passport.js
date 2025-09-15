import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as LocalStrategy } from "passport-local";
import { User } from "../models/models.user.js";
import dotenv from "dotenv";
dotenv.config();

passport.use(
    new LocalStrategy(
        { usernameField: "email" },
        async (email, password, done) => {
            try {
                const user = await User.findOne({ email });

                if (!user) {
                    console.log("Login failed: User not registered.");
                    return done(null, false, {
                        message: "User not found. Please register.",
                    });
                }

                if (!user.password) {
                    return done(null, false, {
                        message: "Account uses Google login. Use Google to sign in.",
                    });
                }

                const isPasswordCorrect = await user.comparePassword(password);

                if (!isPasswordCorrect) {
                    console.log("Login failed: Incorrect password.");
                    return done(null, false, {
                        message: "Invalid email or password.",
                    });
                }

                return done(null, user);
            } catch (error) {
                console.error("Local authentication error:", error.message);
                return done(error);
            }
        }
    )
);

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: `${process.env.CALLBACK_URL}/api/v1/auth/google/callback`
        },
        
        async (accessToken, refreshToken, profile, done) => {
            try {
                // Check if user already exists
                let user = await User.findOne({
                    $or: [
                        { googleId: profile.id },
                        { email: profile.emails[0].value },
                    ],
                });

                // If user doesn't exist, create a new one
                if (!user) {
                    user = await User.create({
                        username: profile.displayName,
                        email: profile.emails[0].value,
                        googleId: profile.id,
                        avatar: profile.photos[0].value,
                    });
                }

                // Return the user (existing or newly created)
                return done(null, user);
            } catch (error) {
                console.log("Google authentication error:", error);
                return done(error);
            }
        }
    )
);

passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error);
    }
});

export default passport;