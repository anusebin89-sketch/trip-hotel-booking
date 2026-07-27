Feature: Reset email flow
  As an authenticated user
  I want to update my account email using my current password
  So that I can keep my account email address up to date securely

  Background:
    Given I am a registered user
    And I am logged in

  Scenario: Successfully change email when current password is correct
    When I submit my current password and a new valid email
    Then the response should return success
    And my email should be updated in the user profile

  Scenario: Fail to change email when current password is incorrect
    When I submit an invalid current password and a new valid email
    Then the response should return unauthorized

  Scenario: Fail to change email when the new email is already registered
    Given another registered user exists
    When I submit my current password and the other user's email
    Then the response should return conflict

  Scenario: Fail to change email when the new email format is invalid
    When I submit my current password and an invalid email
    Then the response should return bad request
