# language: en

@domain-{NN}
Feature: {Feature Name}
  As a {role}
  I want to {action}
  So that {benefit/value}

  Background:
    Given {precondition that applies to all scenarios}
    And {another precondition}

  @scenario-1 @happy-path
  Scenario: {Brief description of scenario outcome}
    Given {initial context}
    When {action is performed}
    Then {expected outcome}
    And {additional outcome}

  @scenario-2 @validation
  Scenario: {Brief description of error case}
    Given {initial context}
    When {invalid action is performed}
    Then {error is shown}
    And {system state remains unchanged}

  @scenario-3 @edge-case
  Scenario Outline: {Parameterized scenario}
    Given a user with <attribute>
    When they perform <action>
    Then the result should be <outcome>

    Examples:
      | attribute | action | outcome |
      | value1    | action1| result1 |
      | value2    | action2| result2 |

  @scenario-4 @negative
  Scenario: {Failure scenario}
    Given {precondition}
    And {another precondition}
    When {action that triggers failure}
    Then {failure is handled gracefully}
    And {user sees appropriate message}
