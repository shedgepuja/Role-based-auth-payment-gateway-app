package com.saurav.payment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication(scanBasePackages = "com.saurav.payment")
@EnableJpaAuditing
public class PaymentGetwayApplication {
    public static void main(String[] args) {
        SpringApplication.run(PaymentGetwayApplication.class, args);
    }
}


