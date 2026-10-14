const { expect } = require("chai");

const BASE_URL = "http://localhost:3001";

let authHeader = null;

const testEmail = `apitest_${Date.now()}@studyhub.com`;
const testPassword = "TestPassword123";

const createdIds = {};

// ======================================================
// HELPER FUNCTION
// ======================================================

async function request(method, endpoint, body = null, authorization = authHeader) {

    const options = {
        method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (authorization) {
        options.headers.Authorization = authorization;
    }

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);

    const text = await response.text();

    let data;

    try {
        data = JSON.parse(text);
    } catch {
        data = text;
    }

    return {
        status: response.status,
        data
    };
}


// ======================================================
// AUTHENTICATION
// ======================================================

describe("StudyHub API - Authentication", function () {

    it("TC-001 - POST /signup should create a new user", async function () {

        const response = await request(
            "POST",
            "/signup",
            {
                email: testEmail,
                password: testPassword,
                confirmPassword: testPassword,
                role: "buyer"
            },
            null
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("message");
        expect(response.data).to.have.property("userId");
    });


    it("TC-002 - POST /signup should reject missing fields", async function () {

        const response = await request(
            "POST",
            "/signup",
            {
                email: testEmail
            },
            null
        );

        expect(response.status).to.equal(400);
        expect(response.data).to.have.property("message");
    });


    it("TC-003 - POST /signup should reject mismatched passwords", async function () {

        const response = await request(
            "POST",
            "/signup",
            {
                email: `mismatch_${Date.now()}@studyhub.com`,
                password: "Password123",
                confirmPassword: "Different123",
                role: "buyer"
            },
            null
        );

        expect(response.status).to.equal(400);
        expect(response.data).to.have.property("message");
    });


    it("TC-004 - POST /login should successfully login", async function () {

        const response = await request(
            "POST",
            "/login",
            {
                email: testEmail,
                password: testPassword
            },
            null
        );

        expect(response.status).to.equal(200);
        expect(response.data).to.have.property("message");
        expect(response.data).to.have.property("token");

        authHeader = `Basic ${response.data.token}`;
    });


    it("TC-005 - POST /login should reject missing password", async function () {

        const response = await request(
            "POST",
            "/login",
            {
                email: testEmail
            },
            null
        );

        expect(response.status).to.equal(400);
        expect(response.data).to.have.property("message");
    });


    it("TC-006 - POST /login should reject incorrect password", async function () {

        const response = await request(
            "POST",
            "/login",
            {
                email: testEmail,
                password: "WrongPassword123"
            },
            null
        );

        expect(response.status).to.equal(401);
        expect(response.data).to.have.property("message");
    });

});


// ======================================================
// AUTHORIZATION
// ======================================================

describe("StudyHub API - Authorization", function () {

    it("TC-007 - Protected API should reject requests without authorization", async function () {

        const response = await request(
            "GET",
            "/product",
            null,
            null
        );

        expect(response.status).to.equal(401);
        expect(response.data).to.have.property("error");
    });

});


// ======================================================
// USER
// ======================================================

describe("StudyHub API - User", function () {

    it("TC-008 - GET /user should return users", async function () {

        const response = await request("GET", "/user");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-009 - POST /user should create a user", async function () {

        const response = await request(
            "POST",
            "/user",
            {
                email: `crud_${Date.now()}@studyhub.com`,
                password: "Test123",
                role: "buyer"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.user = response.data.insertedId;
    });

});


// ======================================================
// PRODUCT
// ======================================================

describe("StudyHub API - Product", function () {

    it("TC-010 - GET /product should return products", async function () {

        const response = await request("GET", "/product");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-011 - POST /product should create a product", async function () {

        const response = await request(
            "POST",
            "/product",
            {
                name: "API Test Textbook",
                price: 250,
                category: "Textbooks",
                description: "Created for API testing"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.product = response.data.insertedId;
    });


    it("TC-012 - GET /product/:id should return a product", async function () {

        if (!createdIds.product) {
            this.skip();
        }

        const response = await request(
            "GET",
            `/product/${createdIds.product}`
        );

        expect(response.status).to.equal(200);
    });

});


// ======================================================
// ORDER
// ======================================================

describe("StudyHub API - Order", function () {

    it("TC-013 - GET /order should return orders", async function () {

        const response = await request("GET", "/order");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-014 - POST /order should create an order", async function () {

        const response = await request(
            "POST",
            "/order",
            {
                customerEmail: testEmail,
                items: [],
                total: 250,
                status: "pending"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.order = response.data.insertedId;
    });

});


// ======================================================
// CART
// ======================================================

describe("StudyHub API - Cart", function () {

    it("TC-015 - GET /cart should return cart records", async function () {

        const response = await request("GET", "/cart");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-016 - POST /cart should create a cart record", async function () {

        const response = await request(
            "POST",
            "/cart",
            {
                userEmail: testEmail,
                productId: "api-test-product",
                quantity: 1
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.cart = response.data.insertedId;
    });

});


// ======================================================
// PAYMENT
// ======================================================

describe("StudyHub API - Payment", function () {

    it("TC-017 - GET /payment should return payments", async function () {

        const response = await request("GET", "/payment");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-018 - POST /payment should create a payment", async function () {

        const response = await request(
            "POST",
            "/payment",
            {
                orderId: "api-test-order",
                amount: 250,
                method: "card",
                status: "pending"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.payment = response.data.insertedId;
    });

});


// ======================================================
// REVIEW
// ======================================================

describe("StudyHub API - Review", function () {

    it("TC-019 - GET /review should return reviews", async function () {

        const response = await request("GET", "/review");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-020 - POST /review should create a review", async function () {

        const response = await request(
            "POST",
            "/review",
            {
                productId: "api-test-product",
                rating: 5,
                comment: "Excellent product"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.review = response.data.insertedId;
    });

});


// ======================================================
// DELIVERY
// ======================================================

describe("StudyHub API - Delivery", function () {

    it("TC-021 - GET /delivery should return deliveries", async function () {

        const response = await request("GET", "/delivery");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-022 - POST /delivery should create a delivery", async function () {

        const response = await request(
            "POST",
            "/delivery",
            {
                orderId: "api-test-order",
                address: "API Test Address",
                status: "pending"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.delivery = response.data.insertedId;
    });

});


// ======================================================
// WISHLIST
// ======================================================

describe("StudyHub API - Wishlist", function () {

    it("TC-023 - GET /wishlist should return wishlist records", async function () {

        const response = await request("GET", "/wishlist");

        expect(response.status).to.equal(200);
        expect(response.data).to.be.an("array");
    });


    it("TC-024 - POST /wishlist should create a wishlist record", async function () {

        const response = await request(
            "POST",
            "/wishlist",
            {
                userEmail: testEmail,
                productId: "api-test-product"
            }
        );

        expect(response.status).to.equal(201);
        expect(response.data).to.have.property("insertedId");

        createdIds.wishlist = response.data.insertedId;
    });

});


// ======================================================
// CLEANUP
// ======================================================

after(async function () {
	this.timeout(10000)

    console.log("\nCleaning up test records...");

    for (const [resource, id] of Object.entries(createdIds)) {

        if (!id) {
            continue;
        }

        try {

            await request(
                "DELETE",
                `/${resource}/${id}`
            );

            console.log(`Deleted test ${resource}: ${id}`);

        } catch (error) {

            console.log(
                `Could not delete ${resource}: ${error.message}`
            );
        }
    }

    console.log("Cleanup complete.\n");
});
