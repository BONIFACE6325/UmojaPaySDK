package com.umojapay.examples;

import com.umojapay.UmojaPay;

public class TestPayment {
    public static void main(String[] args) {
        UmojaPay umoja = new UmojaPay(
            "YOUR_API_KEY",
            "YOUR_API_SECRET",
            "sandbox"
        );

        System.out.println("--- Starting UmojaPay Payment Test (Java) ---");

        try {
            String response = umoja.requestPayment(
                "255754123456",
                5000.0,
                "JAVA-TEST-001"
            );
            System.out.println("Response: " + response);
        } catch (Exception e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}
