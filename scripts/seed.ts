import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, pool } from "../lib/db";
import { products } from "../lib/db/schema";

/**
 * Backend seed content. This is the data layer, not the storefront: the public
 * site reads whatever is active in this table.
 */
const PLAN_SEED = [
    {
        title: "Chef Temmie Student Meal Plan",
        slug: "chef-temmie-student-meal-plan",
        description:
            "A simple, student-friendly meal plan that shows you exactly what to cook, how to stretch your budget and still enjoy every bite.\n\nIt is a digital guide you can open on your phone or laptop while you cook. No app, no subscription — just a plan you can actually follow.\n\nInside, you get a weekly meal structure, budget-conscious recipes and an easy-to-follow cooking guide. Access is linked to your email, so you can open it from any device.",
        price: 0,
        currency: "USD",
        imageUrl: "/meal-plan-cover.png",
    },
    {
        title: "Chef Temmie Shopping List Plan",
        slug: "chef-temmie-shopping-list-plan",
        description:
            "An organised shopping list plan for the weekly shop, so you buy what you need and get home ready to cook.\n\nIt is the companion to the meal plan: a clear list to shop from, delivered the same way and kept in the same library.\n\nRequest it with your email, verify with a one-time code, and open it whenever you are heading out to shop.",
        price: 0,
        currency: "USD",
        imageUrl: null,
    },
];

async function seed() {
    console.log("Seeding database...");

    for (const productData of PLAN_SEED) {
        const [existing] = await db
            .select()
            .from(products)
            .where(eq(products.slug, productData.slug))
            .limit(1);

        if (existing) {
            await db
                .update(products)
                .set({
                    title: productData.title,
                    description: productData.description,
                    price: productData.price,
                    currency: productData.currency,
                    // Never erase a real uploaded file or artwork.
                    imageUrl: existing.imageUrl ?? productData.imageUrl,
                    fileUrl: existing.fileUrl,
                    isActive: true,
                    updatedAt: new Date(),
                })
                .where(eq(products.slug, productData.slug));

            console.log(`Updated ${productData.slug}.`);
        } else {
            await db.insert(products).values({
                ...productData,
                fileUrl: null,
                isActive: true,
            });

            console.log(`Created ${productData.slug}.`);
        }
    }

    console.log("Seeding complete.");
}

seed()
    .catch((error) => {
        console.error("Seed failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await pool.end();
    });
