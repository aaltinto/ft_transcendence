import { FriendsService } from '../data/db.js';
import { FastifyReply, FastifyInstance, FastifyRequest } from 'fastify';
import { publishQueue } from './message.js';

interface UserIdParam {
  userId: string;
}

interface FriendRequestBody {
  friendId: number;
}

interface FriendActionParams {
  userId: string;
  friendId: string;
}

interface FriendshipStatus {
  status: string;
}

// Register all friend-related routes
export default async function friendRoutes(fastify: FastifyInstance) {
  
  // Get user's friends list
  fastify.get<{ Params: UserIdParam }>('/profile/:userId/friends', async (request: FastifyRequest<{ Params: UserIdParam }>, reply: FastifyReply) => {
    try {
      const { userId } = request.params;
      const userIdNum = parseInt(userId);
      
      console.log('👥 Fetching friends for user:', userIdNum);
      
      if (isNaN(userIdNum)) {
        console.log('❌ Invalid user ID');
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const friends = FriendsService.getFriends(userIdNum);
      const friendsCount = FriendsService.getFriendsCount(userIdNum);
      
      console.log('📊 Friends found:', friends.length, 'Count:', friendsCount);
      console.log('👥 Friends data:', friends);
      
      return reply.send({
        success: true,
        data: {
          friends,
          count: friendsCount
        }
      });
    } catch (error) {
      console.error('❌ Error fetching friends:', error);
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch friends' });
    }
  });

  // Get pending friend requests (received)
  fastify.get<{ Params: UserIdParam }>('/profile/:userId/friend-requests', async (request: FastifyRequest<{ Params: UserIdParam }>, reply: FastifyReply) => {
    try {
      const { userId } = request.params;
      const userIdNum = parseInt(userId);
      
      if (isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const pendingRequests = FriendsService.getPendingRequests(userIdNum);
      
      return reply.send({
        success: true,
        data: pendingRequests
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch friend requests' });
    }
  });

  // Get sent friend requests
  fastify.get<{ Params: UserIdParam }>('/profile/:userId/sent-requests', async (request: FastifyRequest<{ Params: UserIdParam }>, reply: FastifyReply) => {
    try {
      const { userId } = request.params;
      const userIdNum = parseInt(userId);
      
      if (isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const sentRequests = FriendsService.getSentRequests(userIdNum);
      
      return reply.send({
        success: true,
        data: sentRequests
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch sent requests' });
    }
  });

  // Send friend request
  fastify.post<{ Params: UserIdParam, Body: FriendRequestBody }>('/profile/:userId/friend-request', async (request: FastifyRequest<{ Params: UserIdParam, Body: FriendRequestBody }>, reply: FastifyReply) => {
    try {
      const { userId } = request.params;
      const { friendId } = request.body;
      const userIdNum = parseInt(userId);
      
      console.log('📤 Friend request received:', { userId: userIdNum, friendId });
      
      if (isNaN(userIdNum) || !friendId) {
        console.log('❌ Invalid user ID or friend ID');
        return reply.code(400).send({ error: 'Invalid user ID or friend ID' });
      }

      if (userIdNum === friendId) {
        console.log('❌ Cannot send friend request to yourself');
        return reply.code(400).send({ error: 'Cannot send friend request to yourself' });
      }

      // Check if relationship already exists
      const existingStatus: FriendshipStatus | null = FriendsService.getFriendshipStatus(userIdNum, friendId);
      if (existingStatus) {
        console.log('❌ Friendship relationship already exists:', existingStatus.status);
        return reply.code(409).send({ 
          error: 'Friendship relationship already exists',
          status: existingStatus.status 
        });
      }

      console.log('✅ Sending friend request to database...');
      const result = FriendsService.sendFriendRequest(userIdNum, friendId);
      console.log('📊 Database result:', result);
      
      if (result.changes > 0) {
        // Publish friend request notification
        try {
          await publishQueue('friend_request_sent', {
            senderId: userIdNum,
            receiverId: friendId,
            type: 'friend_request',
            message: 'You have a new friend request',
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Failed to publish friend request notification:', error);
          // Don't fail the request if notification fails
        }

        return reply.code(201).send({
          success: true,
          message: 'Friend request sent successfully'
        });
      } else {
        return reply.code(500).send({ error: 'Failed to send friend request' });
      }
    } catch (error: any) {
      fastify.log.error(error);
      if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
        return reply.code(404).send({ error: 'User not found' });
      }
      return reply.code(500).send({ error: 'Failed to send friend request' });
    }
  });

  // Accept friend request
  fastify.patch<{ Params: FriendActionParams }>('/profile/:userId/friends/:friendId/accept', async (request: FastifyRequest<{ Params: FriendActionParams }>, reply: FastifyReply) => {
    try {
      const { userId, friendId } = request.params;
      const userIdNum = parseInt(userId);
      const friendIdNum = parseInt(friendId);
      
      if (isNaN(userIdNum) || isNaN(friendIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID or friend ID' });
      }

      const result = FriendsService.acceptFriendRequest(userIdNum, friendIdNum);
      
      if (result.changes > 0) {
        // Publish friend request accepted notification
        try {
          await publishQueue('friend_request_accepted', {
            accepterId: userIdNum,
            requesterId: friendIdNum,
            type: 'friend_accepted',
            message: 'Your friend request was accepted',
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Failed to publish friend request accepted notification:', error);
        }

        return reply.send({
          success: true,
          message: 'Friend request accepted'
        });
      } else {
        return reply.code(404).send({ error: 'Friend request not found' });
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to accept friend request' });
    }
  });

  // Remove friend or reject friend request
  fastify.delete<{ Params: FriendActionParams }>('/profile/:userId/friends/:friendId', async (request: FastifyRequest<{ Params: FriendActionParams }>, reply: FastifyReply) => {
    try {
      const { userId, friendId } = request.params;
      const userIdNum = parseInt(userId);
      const friendIdNum = parseInt(friendId);
      
      if (isNaN(userIdNum) || isNaN(friendIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID or friend ID' });
      }

      const result = FriendsService.removeFriendship(userIdNum, friendIdNum);
      
      if (result.changes > 0) {
        return reply.send({
          success: true,
          message: 'Friendship removed successfully'
        });
      } else {
        return reply.code(404).send({ error: 'Friendship not found' });
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to remove friendship' });
    }
  });

  // Block user
  fastify.post<{ Params: FriendActionParams }>('/profile/:userId/block/:friendId', async (request: FastifyRequest<{ Params: FriendActionParams }>, reply: FastifyReply) => {
    try {
      const { userId, friendId } = request.params;
      const userIdNum = parseInt(userId);
      const friendIdNum = parseInt(friendId);
      
      if (isNaN(userIdNum) || isNaN(friendIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID or friend ID' });
      }

      if (userIdNum === friendIdNum) {
        return reply.code(400).send({ error: 'Cannot block yourself' });
      }

      const result = FriendsService.blockUser(userIdNum, friendIdNum);
      if (result.changes != 1) {
        return reply.send({
        success: false,
        message: "Failed to block user"
      });
      } 
      return reply.send({
        success: true,
        message: 'User blocked successfully'
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to block user' });
    }
  });

  // Check friendship status between two profile
  fastify.get<{ Params: FriendActionParams }>('/profile/:userId/friends/:friendId/status', async (request: FastifyRequest<{ Params: FriendActionParams }>, reply: FastifyReply) => {
    try {
      const { userId, friendId } = request.params;
      const userIdNum = parseInt(userId);
      const friendIdNum = parseInt(friendId);
      
      if (isNaN(userIdNum) || isNaN(friendIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID or friend ID' });
      }

      const status: FriendshipStatus | null = FriendsService.getFriendshipStatus(userIdNum, friendIdNum);
      
      return reply.send({
        success: true,
        data: status || { status: 'none' }
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to check friendship status' });
    }
  });

  // Get user online status
  fastify.get<{ Params: UserIdParam }>('/profile/:userId/status', async (request: FastifyRequest<{ Params: UserIdParam }>, reply: FastifyReply) => {
    try {
      const { userId } = request.params;
      const userIdNum = parseInt(userId);
      
      if (isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const user = FriendsService.getUserById(userIdNum);
      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      return reply.send({
        isOnline: user.status === 'online'
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to get user status' });
    }
  });

  // Accept friend request
  fastify.post<{ Params: { requestId: string, userId: string } }>('/profile/:userId/friend-requests/:requestId/accept', async (request: FastifyRequest<{ Params: { requestId: string, userId: string } }>, reply: FastifyReply) => {
    try {
      const { requestId, userId } = request.params;
      const requestIdNum = parseInt(requestId);
      const userIdNum = parseInt(userId);
      
      if (isNaN(requestIdNum) || isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid request ID or user ID' });
      }

      const result = FriendsService.acceptFriendRequestById(requestIdNum, userIdNum);
      
      if (result.success) {
        return reply.send({ success: true, message: 'Friend request accepted' });
      } else {
        return reply.code(400).send({ error: result.error });
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to accept friend request' });
    }
  });

  // Reject friend request
  fastify.post<{ Params: { requestId: string, userId: string } }>('/profile/:userId/friend-requests/:requestId/reject', async (request: FastifyRequest<{ Params: { requestId: string, userId: string } }>, reply: FastifyReply) => {
    try {
      const { requestId, userId } = request.params;
      const requestIdNum = parseInt(requestId);
      const userIdNum = parseInt(userId);
      
      if (isNaN(requestIdNum) || isNaN(userIdNum)) {
        return reply.code(400).send({ error: 'Invalid request ID or user ID' });
      }

      const result = FriendsService.rejectFriendRequestById(requestIdNum, userIdNum);
      
      if (result.success) {
        return reply.send({ success: true, message: 'Friend request rejected' });
      } else {
        return reply.code(400).send({ error: result.error });
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to reject friend request' });
    }
  });

  // Check if user is blocked
  fastify.get<{ Params: { userId: string, blockedUserId: string } }>('/profile/:userId/blocked/:blockedUserId', async (request: FastifyRequest<{ Params: { userId: string, blockedUserId: string } }>, reply: FastifyReply) => {
    try {
      const { userId, blockedUserId } = request.params;
      const userIdNum = parseInt(userId);
      const blockedUserIdNum = parseInt(blockedUserId);
      
      if (isNaN(userIdNum) || isNaN(blockedUserIdNum)) {
        return reply.code(400).send({ error: 'Invalid user ID' });
      }

      const isBlocked = FriendsService.isUserBlocked(blockedUserIdNum, userIdNum);
      
      return reply.send({
        success: true,
        data: {
          isBlocked
        }
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to check block status' });
    }
  });
}
