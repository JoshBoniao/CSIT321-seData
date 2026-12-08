import { get, post, put } from './client.js'

export const getChallenges = () => get('/api/challenges/get')
export const getChallengesBySubmission = (submissionId) =>
    get('/api/challenges/submission/' + submissionId)
export const raiseChallenge = (challenge) => 
    post('/api/challenges/post', challenge)
// status must be 'APPROVED' or 'REJECTED'
export const resolveChallenge = (id, status) =>
    put('/api/challenges/resolve/' + id, { status })