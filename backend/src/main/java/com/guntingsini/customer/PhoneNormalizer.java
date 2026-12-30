package com.guntingsini.customer;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.regex.Pattern;

public class PhoneNormalizer {
    // Malaysian mobile numbers: +60 followed by 9 or 10 digits (covers 011-xxxx xxxx too)
    private static final Pattern MY_MOBILE = Pattern.compile("^\\+601[0-9]{8,9}$");

    private PhoneNormalizer() {
    }

    public static String normalize(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phone number is required");
        }

        // Remove spaces, dashes, parentheses
        String cleaned = raw.trim().replaceAll("[\\s\\-()]", "");

        if (cleaned.startsWith("01")) {
            cleaned = "+60" + cleaned.substring(1);
        } else if (cleaned.startsWith("601")) {
            cleaned = "+" + cleaned;
        }

        if (!MY_MOBILE.matcher(cleaned).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid Malaysian mobile number (e.g. 012-3456789)"
            );
        }
        return cleaned;
    }
}
