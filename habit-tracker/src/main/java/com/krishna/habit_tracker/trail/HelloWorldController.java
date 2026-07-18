package com.krishna.habit_tracker.trail;

import com.krishna.habit_tracker.controller.HelloWorldBean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/**
 * Demo/scaffolding endpoints used while first wiring up the Angular
 * frontend's HttpClient. Not part of the real Habit Tracker API surface -
 * kept alongside {@link HealthController} in the "trail" package, which
 * groups this kind of throwaway/diagnostic endpoint.
 */
@RestController
public class HelloWorldController {

    @GetMapping("/helloWorld")
    public HelloWorldBean helloWorld() {
        return new HelloWorldBean("Called Successfully");
    }

    @GetMapping(path = "helloWorld/path-variable/{name}")
    public HelloWorldBean helloWorldBeanPath(@PathVariable String name) {
        return new HelloWorldBean("Hello World - " + name);
    }
}
